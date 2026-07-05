// demo-data.js
// Демонстрационные данные вместо реального Supabase/бэкенда.
// В боевой версии эти данные будут приходить с локального Python-сервера (SQLite),
// см. backend/main.py

const DEMO_DESIGNS = [
  { id: "R10827B", name: "Flash Up Orange Rhythm", createdAt: "2026-06-28" },
  { id: "R12547B", name: "Flash Up Game Mode XP",   createdAt: "2026-05-14" },
  { id: "R09214A", name: "Flash Cherry Rush",        createdAt: "2026-04-02" },
];

// Стартовое состояние демо (можно менять для показа разных сценариев)
const DEMO_STATE = {
  currentDesignId: "R10827B",
  speed: 2840,
  metrics: {
    checked: 184320,
    warn: 3,
    danger: 1
  },
  log: [
    { time: "14:32:07", text: "чужой дизайн, банка №184 219", tag: "danger", tagLabel: "алерт отправлен" },
    { time: "14:18:41", text: "низкая уверенность, банка №179 004", tag: "warn", tagLabel: "на проверку" },
    { time: "13:55:12", text: "эталон обновлён, R10827B", tag: "neutral", tagLabel: "системное" }
  ],
  activeAlert: {
    title: "Обнаружен чужой дизайн",
    sub: "14:32:07 · банка №184 219 · подтверждено на 24 кадрах"
  }
};
