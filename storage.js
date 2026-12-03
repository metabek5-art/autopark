const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const Store={k:'auto_parking_pro_v1',
d:{money:0,unlocked:1,stars:{},cars:['sedan'],car:'sedan',color:'#e63946',sfx:1,vol:.6,mus:.3,sens:1,cams:1,gfx:'high'},
load(){try{Object.assign(this.d,JSON.parse(localStorage.getItem(this.k)||'{}'))}catch(e){}},
save(){try{localStorage.setItem(this.k,JSON.stringify(this.d))}catch(e){}},
reset(){try{localStorage.removeItem(this.k)}catch(e){}location.reload()}};
Store.load();
