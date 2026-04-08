import React from 'react';
import { Meteors } from './ui/Meteors';
import { Particles } from './ui/Particles';

const MenuBackground = () => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#0B0F19]">
      {/* Star Particles dưới cùng */}
      <Particles
        className="absolute inset-0"
        quantity={150}
        staticity={30}
        ease={50}
        size={0.6}
        color="#ffffff"
      />

      {/* Meteors bên trên */}
      <Meteors number={30} />

      {/* Lớp phủ Gradient làm nền tối ở dưới để chữ và các nút dễ đọc */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19]/60 to-purple-900/20 pointer-events-none"></div>
    </div>
  );
};

export default MenuBackground;
