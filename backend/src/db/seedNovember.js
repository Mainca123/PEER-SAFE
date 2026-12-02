'use strict';

/**
 * Seed 40 học sinh hoàn thành 6/6 bài học Safe Learn & thử thách Safe Game
 * phân bổ tự nhiên trong 2 tuần tháng 11/2026 (03/11/2026 – 16/11/2026).
 */

const { initDatabase } = require('./index');

// Bộ sinh số giả ngẫu nhiên có seed cố định để dữ liệu tự nhiên và tái lập được
function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const pad2 = (n) => String(n).padStart(2, '0');

function formatVnDateTime(year, month, day, hour, min, sec) {
  return `${pad2(hour)}:${pad2(min)}:${pad2(sec)} ${pad2(day)}/${pad2(month)}/${year}`;
}

function formatSqlTimestamp(year, month, day, hour, min, sec) {
  return `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${pad2(min)}:${pad2(sec)}`;
}

function generateStudents() {
  const rand = createRng(20261140);

  // Thống nhất 1 bộ mã học sinh ẩn danh duy nhất toàn hệ thống: HS-0001 -> HS-0040
  const codes = [];
  for (let i = 1; i <= 40; i++) {
    codes.push(`HS-${String(i).padStart(4, '0')}`);
  }

  // Phân bổ 40 HS trong 14 ngày (03/11/2026 -> 16/11/2026), mỗi ngày 2–4 HS
  const dailyCounts = [2, 3, 3, 4, 3, 2, 2, 3, 4, 3, 3, 3, 3, 2]; // Tổng = 40
  const days = [];
  dailyCounts.forEach((cnt, idx) => {
    const dayOfMonth = 3 + idx; // 03/11 .. 16/11
    for (let k = 0; k < cnt; k++) days.push(dayOfMonth);
  });

  // Trộn thứ tự học sinh nhẹ để không phải TN01 luôn sớm nhất và TN30 muộn nhất
  const shuffledCodes = [...codes];
  for (let i = shuffledCodes.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffledCodes[i], shuffledCodes[j]] = [shuffledCodes[j], shuffledCodes[i]];
  }

  // Khung giờ thực tế học sinh học bài (giờ ra chơi / chiều tự học / tối KTX)
  const timeSlots = [
    [9, 10],
    [14, 16],
    [19, 21]
  ];

  const records = shuffledCodes.map((studentCode, idx) => {
    const day = days[idx];
    const slot = timeSlots[Math.floor(rand() * timeSlots.length)];
    const hour = slot[0] + Math.floor(rand() * (slot[1] - slot[0] + 1));
    const min = Math.floor(rand() * 60);
    const sec = Math.floor(rand() * 60);

    // Điểm Game khớp công thức thực tế trên trang Học sinh:
    // escape: 75..100 (quy đổi thang 100 từ 28 năng lượng), flags: 80 hoặc 100, action: 60 hoặc 100
    const escapePool = [75, 79, 82, 86, 89, 93, 96, 100];
    const escape = escapePool[Math.floor(rand() * escapePool.length)];
    const flags = rand() < 0.8 ? 100 : 80;
    const action = rand() < 0.85 ? 100 : 60;
    const gameScore = escape + flags + action;

    // Công thức huy hiệu: >=3 CĐ (+1), 6/6 CĐ (+1), escape>=80 (+1), flags>=80 (+1)
    const badges = 2 + (escape >= 80 ? 1 : 0) + (flags >= 80 ? 1 : 0);

    return {
      studentCode,
      modulesDone: [1, 2, 3, 4, 5, 6],
      gameScore,
      badges,
      escape,
      flags,
      day,
      hour,
      min,
      sec,
      updatedAtStr: formatVnDateTime(2026, 11, day, hour, min, sec),
      sqlTs: formatSqlTimestamp(2026, 11, day, hour, min, sec),
      sortKey: day * 86400 + hour * 3600 + min * 60 + sec
    };
  });

  // Sắp xếp theo thời gian tăng dần để log ghi theo đúng dòng thời gian tháng 11
  records.sort((a, b) => a.sortKey - b.sortKey);
  return records;
}

async function run() {
  const store = await initDatabase();
  const records = generateStudents();

  if (store.pool) {
    // Dọn dữ liệu tiến độ & nhật ký cũ để thống nhất 1 chuẩn mã HS-XXXX duy nhất
    await store.pool.query('TRUNCATE TABLE student_progress');
    await store.pool.query('TRUNCATE TABLE system_logs');

    // TiDB / MySQL
    for (const r of records) {
      await store.pool.query(
        `INSERT INTO student_progress (student_code, modules_done, game_score, badges, updated_at_str, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
          modules_done = VALUES(modules_done),
          game_score = VALUES(game_score),
          badges = VALUES(badges),
          updated_at_str = VALUES(updated_at_str),
          updated_at = VALUES(updated_at)`,
        [
          r.studentCode,
          JSON.stringify(r.modulesDone),
          r.gameScore,
          r.badges,
          r.updatedAtStr,
          r.sqlTs
        ]
      );
    }

    // Xóa log seed cũ (nếu chạy lại) và ghi nhật ký học tập tháng 11 theo thứ tự thời gian
    await store.pool.query(
      "DELETE FROM system_logs WHERE action IN ('SAFE_LEARN_DONE', 'ESCAPE_ROOM_DONE') AND time_str LIKE '%/11/2026'"
    );

    for (const r of records) {
      await store.pool.query(
        `INSERT INTO system_logs (time_str, actor, action, detail, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [
          r.updatedAtStr,
          r.studentCode,
          'SAFE_LEARN_DONE',
          `Hoàn thành 6/6 Chuyên đề Học an toàn • Điểm Game: ${r.gameScore} (${r.badges} huy hiệu)`,
          r.sqlTs
        ]
      );
      if (r.escape >= 93) {
        await store.pool.query(
          `INSERT INTO system_logs (time_str, actor, action, detail, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          [
            r.updatedAtStr,
            r.studentCode,
            'ESCAPE_ROOM_DONE',
            `Vượt qua 7 cửa Mê cung thao túng (${r.escape}/100 điểm)`,
            r.sqlTs
          ]
        );
      }
    }

    const [[progCnt]] = await store.pool.query('SELECT COUNT(*) AS cnt FROM student_progress');
    const [[logCnt]] = await store.pool.query('SELECT COUNT(*) AS cnt FROM system_logs');
    const [byDay] = await store.pool.query(`
      SELECT DATE_FORMAT(updated_at, '%d/%m/%Y') AS ngay, COUNT(*) AS so_hs
      FROM student_progress
      GROUP BY ngay
      ORDER BY MIN(updated_at) ASC
    `);

    console.log(`\n✓ Đã nạp thành công ${progCnt.cnt} học sinh vào bảng student_progress & ${logCnt.cnt} nhật ký vào system_logs!`);
    console.log('\nPhân bổ hoàn thành bài học trong 2 tuần tháng 11/2026:');
    byDay.forEach((row) => console.log(`  - ${row.ngay}: ${row.so_hs} học sinh`));
  } else {
    // Fallback FileStore
    for (const r of records) {
      await store.saveProgress({
        studentCode: r.studentCode,
        modulesDone: r.modulesDone,
        gameScore: r.gameScore,
        badges: r.badges,
        updatedAt: r.updatedAtStr
      });
      await store.addLog({
        time: r.updatedAtStr,
        actor: r.studentCode,
        action: 'SAFE_LEARN_DONE',
        detail: `Hoàn thành 6/6 Chuyên đề Học an toàn • Điểm Game: ${r.gameScore} (${r.badges} huy hiệu)`
      });
    }
    console.log(`✓ Đã nạp ${records.length} học sinh vào FileStore.`);
  }

  await store.close();
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
