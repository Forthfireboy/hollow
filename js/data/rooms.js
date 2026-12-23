export const ROOMS = {
  room_01: {
    x: 48,
    y: 38,
    width: 704,
    height: 356,
    wallThickness: 18,
    hole: { x: 145, width: 68 },
    spawn: { x: 161, y: -90 },
    leftDoor: { x: 30, y: 298, width: 18, height: 96, broken: false },
    hintZone: { x: 145, width: 68 }, // ngay dưới lỗ trần
    notes: [
      {
        id: 'death_note',
        x: 678,
        y: 364,
        width: 24,
        height: 28,
        interactRadius: 64,
        title: 'Tờ note',
        text: 'When you are reading this, you have already died'
      }
    ]
  }
};
