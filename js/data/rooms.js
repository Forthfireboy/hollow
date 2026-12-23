export const ROOMS = {
  room_01: {
    x: 40,
    y: 30,
    width: 720,
    height: 360,
    wallThickness: 20,
    spawn: { x: 120, y: 350 },
    notes: [
      {
        id: 'intro_note',
        x: 690, // room.x + room.width - 70
        y: 362, // room.y + room.height - 28
        width: 24,
        height: 28,
        interactRadius: 65,
        title: 'Tờ giấy cũ',
        text: 'Nếu bạn đọc được dòng này, căn phòng thử nghiệm đã hoạt động! Từ đây chúng ta sẽ thêm quái vật, EXP và Skill Tree vô hạn.'
      }
    ]
  }
};
