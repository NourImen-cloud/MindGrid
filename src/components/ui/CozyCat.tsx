import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

interface CozyCatProps {
  size?: number;
}

export function CozyCat({ size = 210 }: CozyCatProps) {
  return (
    <Svg width={size} height={size * 1.05} viewBox="0 0 220 230">
      {/* Soft leafy plants behind cat */}
      <Path
        d="M36 205 C28 165, 22 135, 26 105"
        stroke="#7FA876"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <Ellipse cx="20" cy="145" rx="11" ry="6" transform="rotate(-30 20 145)" fill="#8DB882" />
      <Ellipse cx="35" cy="130" rx="11" ry="6" transform="rotate(25 35 130)" fill="#8DB882" />
      <Ellipse cx="18" cy="118" rx="10" ry="5" transform="rotate(-25 18 118)" fill="#9AC48E" />
      <Ellipse cx="34" cy="105" rx="9" ry="5" transform="rotate(30 34 105)" fill="#9AC48E" />

      <Path
        d="M178 205 C186 170, 192 145, 190 120"
        stroke="#7FA876"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <Ellipse cx="174" cy="162" rx="9" ry="5" transform="rotate(-28 174 162)" fill="#8DB882" />
      <Ellipse cx="195" cy="150" rx="9" ry="5" transform="rotate(25 195 150)" fill="#8DB882" />
      <Ellipse cx="178" cy="136" rx="8" ry="4.5" transform="rotate(-25 178 136)" fill="#9AC48E" />
      <Ellipse cx="194" cy="126" rx="8" ry="4.5" transform="rotate(25 194 126)" fill="#9AC48E" />

      {/* Mossy ground */}
      <Ellipse cx="110" cy="208" rx="92" ry="18" fill="#A6BC78" opacity="0.65" />

      {/* Tail */}
      <Path
        d="M148 198 C178 198, 200 194, 204 185 C206 179, 196 177, 182 181 C168 184, 152 186, 142 186"
        fill="#7E756B"
      />
      <Path d="M170 183 L173 196" stroke="#5A534B" strokeWidth="4" strokeLinecap="round" />
      <Path d="M186 180 L189 194" stroke="#5A534B" strokeWidth="4" strokeLinecap="round" />

      {/* Chubby Body */}
      <Ellipse cx="106" cy="164" rx="58" ry="52" fill="#8D847A" />
      {/* Cream Belly Patch */}
      <Ellipse cx="100" cy="176" rx="34" ry="36" fill="#E6E1D5" />
      {/* Side tabby stripes */}
      <Path d="M142 142 C152 144, 158 148, 160 153" stroke="#5A534B" strokeWidth="5" strokeLinecap="round" fill="none" />
      <Path d="M146 158 C156 160, 161 164, 162 169" stroke="#5A534B" strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* Front Paws */}
      <Ellipse cx="88" cy="204" rx="9" ry="7" fill="#E6E1D5" />
      <Ellipse cx="115" cy="204" rx="9" ry="7" fill="#E6E1D5" />

      {/* Left & Right Ears */}
      <Path d="M54 88 L50 38 C50 34, 55 32, 59 35 L92 64 Z" fill="#6F675E" />
      <Path d="M58 80 L56 46 L82 66 Z" fill="#F29E99" />

      <Path d="M156 88 L160 38 C160 34, 155 32, 151 35 L118 64 Z" fill="#6F675E" />
      <Path d="M152 80 L154 46 L128 66 Z" fill="#F29E99" />

      {/* Head */}
      <Ellipse cx="105" cy="96" rx="58" ry="46" fill="#9A9187" />
      {/* Cream Cheek / Chin */}
      <Path
        d="M52 104 C56 132, 80 142, 105 142 C130 142, 154 132, 158 104 C144 114, 128 112, 105 112 C82 112, 66 114, 52 104 Z"
        fill="#ECE7DC"
      />
      {/* Forehead Stripes */}
      <Path d="M105 52 L105 68" stroke="#5F5850" strokeWidth="4.5" strokeLinecap="round" />
      <Path d="M93 55 L96 69" stroke="#5F5850" strokeWidth="4" strokeLinecap="round" />
      <Path d="M117 55 L114 69" stroke="#5F5850" strokeWidth="4" strokeLinecap="round" />

      {/* Big Cozy Eyes */}
      <Circle cx="78" cy="96" r="20" fill="#F5E59A" stroke="#3A3632" strokeWidth="2.5" />
      <Circle cx="128" cy="96" r="20" fill="#F5E59A" stroke="#3A3632" strokeWidth="2.5" />
      {/* Pupils */}
      <Circle cx="79" cy="96" r="14" fill="#1F1D1B" />
      <Circle cx="127" cy="96" r="14" fill="#1F1D1B" />
      {/* Eye Sparkles */}
      <Circle cx="73" cy="90" r="4" fill="#FFFFFF" />
      <Circle cx="121" cy="90" r="4" fill="#FFFFFF" />
      <Circle cx="83" cy="102" r="1.8" fill="#FFFFFF" opacity="0.8" />
      <Circle cx="131" cy="102" r="1.8" fill="#FFFFFF" opacity="0.8" />

      {/* Cute Pink Nose & Mouth */}
      <Path d="M100 112 L108 112 L104 117 Z" fill="#F29E99" />
      <Path
        d="M99 121 C101 124, 104 123, 104 118 C104 123, 107 124, 109 121"
        stroke="#5A534B"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />

      {/* Whiskers */}
      <Path d="M48 96 L28 92" stroke="#3A3632" strokeWidth="1.5" strokeLinecap="round" />
      <Path d="M47 102 L26 102" stroke="#3A3632" strokeWidth="1.5" strokeLinecap="round" />
      <Path d="M49 108 L29 112" stroke="#3A3632" strokeWidth="1.5" strokeLinecap="round" />

      <Path d="M160 96 L180 92" stroke="#3A3632" strokeWidth="1.5" strokeLinecap="round" />
      <Path d="M161 102 L182 102" stroke="#3A3632" strokeWidth="1.5" strokeLinecap="round" />
      <Path d="M159 108 L179 112" stroke="#3A3632" strokeWidth="1.5" strokeLinecap="round" />

      {/* Hidden dummy rect for bounding */}
      <Rect x="0" y="0" width="220" height="230" fill="none" />
    </Svg>
  );
}
