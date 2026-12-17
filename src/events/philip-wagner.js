// Philip Wagner's events. They fire for everybody else. See game/events.js.

(function (A) {
  "use strict";

  const STILL = 3;          // seconds the field holds its breath
  const NEAR = 260;         // a rock this close to a ship is not thrown at it
  const SPARE = 0.6;        // radians either side of that ship it stays out of

  /** Whether `angle` from `rock` points at a ship close enough to be unfair. */
  function aimedAtSomebody(rock, angle, ships) {
    for (const s of ships) {
      const dx = s.x - rock.x, dy = s.y - rock.y;
      if (dx * dx + dy * dy > NEAR * NEAR) continue;
      let off = Math.abs(Math.atan2(dy, dx) - angle) % A.TAU;
      if (off > Math.PI) off = A.TAU - off;
      if (off < SPARE) return true;
    }
    return false;
  }

  A.defineEvent({
    id: "pw:dead-air",
    by: "Philip Wagner",
    name: "DEAD AIR",
    blurb: "EVERYTHING HOLDS ITS BREATH",
    minWave: 3,
    weight: 1,
    cooldown: 3,
    // a pause, and four ways out of it
    icon: `M10 8v8 M14 8v8
           M3.5 3.5l3 3 M3.5 3.5h2.4 M3.5 3.5v2.4
           M20.5 3.5l-3 3 M20.5 3.5h-2.4 M20.5 3.5v2.4
           M3.5 20.5l3-3 M3.5 20.5h2.4 M3.5 20.5v-2.4
           M20.5 20.5l-3-3 M20.5 20.5h-2.4 M20.5 20.5v-2.4`,
    // The glyph's floor is the stillness itself: while() is first asked the
    // frame the hold runs out, so that is where the field lets go.
    holds: STILL,

    // Every rock stops where it is, and the band stops with it. Two seconds of
    // a field that is not going anywhere is the whole warning: find room.
    fire() {
      this.held = A.asteroids.map((rock) => {
        const was = { rock, speed: Math.hypot(rock.vx, rock.vy), spin: rock.spin };
        rock.vx = rock.vy = 0;
        rock.spin = 0;
        return was;
      });
      // the ceiling is in case the run ends before the thaw; the thaw lifts it
      if (A.hush) A.hush(STILL + 1);
      A.screenFlash(A.hue + 180, 0.25);
    },

    // ... and then everything leaves at once, each rock at its own old speed
    // and none of it on a line into a ship that is standing next to it.
    while() {
      if (!this.held) return false;
      const ships = A.flyingShips();
      for (const { rock, speed, spin } of this.held) {
        if (!A.asteroids.includes(rock)) continue;     // shot while it stood
        let angle = A.rand(0, A.TAU);
        for (let i = 0; i < 6 && aimedAtSomebody(rock, angle, ships); i++) {
          angle = A.rand(0, A.TAU);
        }
        rock.vx = Math.cos(angle) * speed;
        rock.vy = Math.sin(angle) * speed;
        rock.spin = spin;
      }
      this.held = null;
      if (A.hush) A.hush(0);
      A.shakeBy(8);
      A.aberrate(0.7);
      A.boom(1);
      return false;
    },
  });
})(ASTEROIDS);
