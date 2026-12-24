// Chỉ số của từng loại quái. Thêm loại mới bằng cách kế thừa:
//   brute: { ...INTRUDER, hp: 120, speed: 1.6, color: '#8a4fd0' }
const INTRUDER = {
  width: 38,
  height: 40,
  color: '#d94848',
  hitColor: '#ff6b6b',   // màu tia lửa khi trúng đòn
  hp: 60,
  speed: 2.35,
  damage: 15,            // sát thương khi chạm
  stunAfterHit: 2.0,     // đứng lại sau khi đánh trúng nhân vật (giây)
  invulnTime: 1.0,       // bất tử sau khi trúng đòn (giây)
  alertTime: 1.0,        // thời gian hiện dấu "!"
  detectRange: 260,      // tầm phát hiện
  leashRange: 430,       // tầm bám đuổi
  instantDetect: true,   // phát hiện ngay, không cần vào tầm
  soulValue: 20          // soul mỗi viên
};

export const ENEMY_TYPES = {
  intruder: INTRUDER,
  // Quái ngoài đường: giống intruder, tầm nhìn theo tầm, gấp đôi bản trước (170/320)
  wanderer: { ...INTRUDER, instantDetect: false, detectRange: 340, leashRange: 640 }
};
