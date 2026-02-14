"use client";

import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";

export default function HeartBackground() {
  const particlesInit = async (engine) => {
    await loadFull(engine);
  };

  return (
    <div className="absolute inset-0 -z-10">
      <Particles
        init={particlesInit}
        options={{
          background: {
            color: "transparent",
          },
          fullScreen: {
            enable: false,
          },
          particles: {
            number: {
              value: 30,
            },
            shape: {
              type: "char",
              character: {
                value: "❤",
                font: "Verdana",
                weight: "400",
              },
            },
            size: {
              value: 14,
              random: true,
            },
            move: {
              enable: true,
              speed: 0.7,
              direction: "top",
              outModes: {
                default: "out",
              },
            },
            opacity: {
              value: 0.6,
              random: true,
            },
          },
        }}
      />
    </div>
  );
}
