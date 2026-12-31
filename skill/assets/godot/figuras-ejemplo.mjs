export default K => {
  const L = K.lomas([
    { x: -9, z: 9, r: 8, rz: 6, h: 3.0, color: ['#6a1040', '#d8395e'] }, { x: 3, z: 12.5, r: 7, rz: 4.5, h: 1.6, color: ['#8a1a48', '#f0586f'] }, { x: 11, z: 8.5, r: 8, rz: 6, h: 3.4, color: ['#5e0e44', '#e8466a'] },
    { x: -3, z: 3, r: 7, rz: 5, h: 1.9, color: ['#b83a5c', '#ff8a7e'] }, { x: 6, z: 1, r: 6, rz: 4.5, h: 2.6, color: ['#c04468', '#ffa08c'] }, { x: -12, z: -1, r: 8, h: 3.6, color: ['#5a2a8c', '#c65aa8'] },
    { x: 15, z: -3, r: 7, h: 5.0, color: ['#6a2a8c', '#e86a9c'] }, { x: 0, z: -6, r: 9, rz: 6, h: 2.0, color: ['#c0587c', '#ffb0a4'] }, { x: 10, z: -11, r: 8, h: 4.4, color: ['#a0509a', '#f7a0b2'] }, { x: -14, z: -11, r: 9, h: 5.0, color: ['#7a4aa8', '#ee86a8'] },
    { x: -4, z: 20, r: 8, rz: 4.5, h: 2.4, color: ['#241a5c', '#4a4ab0'] }, { x: 9, z: 20, r: 8, rz: 4.5, h: 2.8, color: ['#1c1a54', '#3e52b4'] }], { suelo: -1.2, color: '#5a2478', manchas: .28 });
  return {
    piso: K.terreno({ ancho: 44, fondo: 44, centro: [0, 2], paso: .45, ...L }),
    cuerpo: K.esculpir([
      { f: 'elipsoide', c: [0, 1.5, 0], r: [8.0, 9, 6.4], color: ['#8a1a5e', '#f0607f'] }, { f: 'elipsoide', c: [0, 0, 2.4], r: [5.6, 7, 5.2], color: ['#ffa39c', '#ff9aa8'], k: 1.2 },
      { f: 'capsula', a: [-6.7, 5, .6], b: [-8.6, -2, 5], ra: 2.7, rb: 2.3, color: ['#b02a62', '#e04a74'] }, { f: 'capsula', a: [6.7, 5, .6], b: [8.6, -2, 5], ra: 2.7, rb: 2.3, color: ['#b02a62', '#e04a74'] }], { suavidad: 1.4, paso: .5, mezclaColor: .9, alcanceAO: 2.6 }),
    cabeza: K.esculpir([
      { f: 'elipsoide', c: [0, .6, 0], r: [4.9, 4.7, 4.2], color: ['#e04a74', '#f0607f'] }, { f: 'elipsoide', c: [-2.8, -1.5, 2.2], r: [2.1, 1.9, 1.9], color: '#ff8a98', k: .9 }, { f: 'elipsoide', c: [2.8, -1.5, 2.2], r: [2.1, 1.9, 1.9], color: '#ff8a98', k: .9 },
      { f: 'elipsoide', c: [0, -1.9, 3.5], r: [2.5, 1.5, 1.6], color: '#ffbdb2', k: .6, largo: .3, peso: 1.5 }, { f: 'capsula', a: [-3.4, 2.75, 3.0], b: [-1.2, 3.1, 3.8], ra: .55, rb: .72, color: '#a8184a', k: .5, largo: .7, peso: 1.4 }, { f: 'capsula', a: [3.4, 2.75, 3.0], b: [1.2, 3.1, 3.8], ra: .55, rb: .72, color: '#a8184a', k: .5, largo: .7, peso: 1.4 }], { suavidad: .7, paso: .3, mezclaColor: .4, alcanceAO: 1.8 }),
  };
};
