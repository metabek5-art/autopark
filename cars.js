// speed: m/s (top), acc: m/s2, brake: m/s2, steer: handling multiplier; w,l: meters; h: cabin height
const CARS={
sedan:{n:'Sedan',price:0,speed:16,acc:6,brake:12,steer:1,w:1.8,l:4.4,h:.5},
hatch:{n:'Hatchback',price:350,speed:15,acc:6.5,brake:12,steer:1.1,w:1.7,l:3.8,h:.6},
suv:{n:'SUV',price:700,speed:15,acc:5.5,brake:11,steer:.9,w:2,l:4.7,h:.7},
sport:{n:'Sport Car',price:900,speed:23,acc:9.5,brake:16,steer:1.15,w:1.9,l:4.3,h:.4},
lux:{n:'Luxury Car',price:1500,speed:18,acc:7,brake:13,steer:.95,w:1.95,l:4.7,h:.5}};
const COLORS=['#e63946','#457b9d','#f4a261','#2a9d8f','#ffffff','#222222','#8d99ae','#ffd166'];
