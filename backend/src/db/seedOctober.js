'use strict';

/**
 * Seed 30 học sinh lớp 10A mô phỏng để thử chức năng, không dùng làm minh chứng
 * (hoàn thành 6/6 bài học Safe Learn & thử thách số Digital Challenge)
 * trong khoảng thời gian 14h00 – 16h00 ngày 13/10/2026.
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
  const rand = createRng(20261013);

  // 30 học sinh tham gia thực nghiệm mô hình: HS-0001 -> HS-0030
  const codes = [];
  for (let i = 1; i <= 30; i++) {
    codes.push(`HS-${String(i).padStart(4, '0')}`);
  }

  // Trộn thứ tự hoàn thành để tự nhiên (không phải HS-0001 luôn sớm nhất)
  const shuffledCodes = [...codes];
  for (let i = shuffledCodes.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffledCodes[i], shuffledCodes[j]] = [shuffledCodes[j], shuffledCodes[i]];
  }

  // Phân bổ thời điểm hoàn thành tự nhiên trong khung giờ thực nghiệm 14:00 – 16:00 ngày 13/10/2026
  // (từ 14:14:00 đến 15:56:59, chia đều các khoảng 3–4 phút kèm độ lệch ngẫu nhiên)
  const startMinuteOffset = 14; // 14:14
  const spanMinutes = 102; // đến ~15:56 (tổng 102 phút, nằm gọn trong 14:00–16:00)

  const records = shuffledCodes.map((studentCode, idx) => {
    const baseOffset = startMinuteOffset + (idx / 30) * spanMinutes;
    const jitter = (rand() - 0.5) * 3.2;
    const clampedMin = Math.max(12, Math.min(117, Math.floor(baseOffset + jitter)));
    const hour = 14 + Math.floor(clampedMin / 60);
    const min = clampedMin % 60;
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
      hour,
      min,
      sec,
      updatedAtStr: formatVnDateTime(2026, 10, 13, hour, min, sec),
      sqlTs: formatSqlTimestamp(2026, 10, 13, hour, min, sec),
      sortKey: hour * 3600 + min * 60 + sec
    };
  });

  // Sắp xếp theo thời gian tăng dần để log ghi theo đúng dòng thời gian 14h–16h ngày 13/10/2026
  records.sort((a, b) => a.sortKey - b.sortKey);
  return records;
}

async function run() {
  const store = await initDatabase();
  const records = generateStudents();

  if (store.pool) {
    // Xóa sạch dữ liệu tiến độ & nhật ký cũ (bỏ 40 HS tháng 11) để giữ đúng 30 HS thực nghiệm ngày 13/10/2026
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
    const [[rangeRow]] = await store.pool.query(`
      SELECT
        MIN(updated_at) AS min_ts,
        MAX(updated_at) AS max_ts
      FROM student_progress
    `);

    console.log(`\n✓ Đã nạp thành công ${progCnt.cnt} học sinh vào bảng student_progress & ${logCnt.cnt} nhật ký vào system_logs!`);
    console.log(`✓ Khung thời gian thực nghiệm: ${rangeRow.min_ts} → ${rangeRow.max_ts}`);
  } else {
    // Fallback FileStore: xóa sạch progress & logs cũ trước khi nạp 30 HS mới
    store.state.progress = {};
    store.state.logs = [];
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
    console.log(`✓ Đã nạp ${records.length} học sinh (13/10/2026 14h–16h) vào FileStore.`);
  }

  await store.close();
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
