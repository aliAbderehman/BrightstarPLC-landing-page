// const scrollers = document.querySelectorAll(".scroller");

// if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
//   addAnimation();
// }

// function addAnimation() {
//   scrollers.forEach((scroller) => {
//     scroller.setAttribute("data-animated", true);

//     const scrollerInner = scroller.querySelector(".scroller__inner");
//     const scrollerContent = Array.from(scrollerInner.children);

//     scrollerContent.forEach((item) => {
//       const duplicatedItem = item.cloneNode(true);
//       duplicatedItem.setAttribute("area-hidden", true);
//       scrollerInner.appendChild(duplicatedItem);
//     });
//   });
// }

//////////////////////////////////////
//////////////////////////////////////
//////////////////////////////////////

// gsap.registerPlugin(ScrollTrigger);

// const scroller = document.querySelector(".scroller");
// const inner = document.querySelector(".scroller__inner");

// // Clone until we cover at least 2x viewport width
// let totalContentWidth = inner.offsetWidth;
// while (totalContentWidth < window.innerWidth * 2) {
//   const clone = inner.cloneNode(true);
//   scroller.appendChild(clone);
//   totalContentWidth += inner.offsetWidth;
// }

// let currentX = 0;
// let velocity = 0;
// let direction = -1;
// const speed = 1;

// ScrollTrigger.create({
//   start: 0,
//   end: "max",
//   onUpdate: (self) => {
//     velocity = self.getVelocity();
//     direction = velocity > 0 ? -1 : velocity < 0 ? 1 : direction;
//   },
// });

// gsap.ticker.add(() => {
//   currentX += velocity * -0.02;
//   velocity *= 0.9;
//   currentX += speed * direction;

//   scroller.style.transform = `translateX(${currentX}px)`;

//   // When we've shifted past one innerWidth, reset position
//   if (currentX <= -inner.offsetWidth) {
//     currentX += inner.offsetWidth;
//   } else if (currentX >= 0) {
//     currentX -= inner.offsetWidth;
//   }
// });

/////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////

gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {
  const scroller = document.querySelector(".scroller");
  if (!scroller) return;

  const wrapper = scroller.closest(".scroller__wrapper");
  const inner = scroller.querySelector(".scroller__inner");
  if (!wrapper || !inner) return;

  let loopWidth = 0;
  let currentX = 0;
  let velocity = 0;
  let direction = -1; // -1 = left, 1 = right
  const baseSpeed = 1;
  const decay = 0.92;

  // Repeat the sequence until the track covers the viewport in either direction.
  const rebuildTrack = () => {
    scroller.querySelectorAll('[data-scroller-clone="true"]').forEach((clone) => {
      clone.remove();
    });

    const sequenceWidth = inner.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(scroller).columnGap) || 0;
    if (!sequenceWidth) return;

    loopWidth = sequenceWidth + gap;
    const requiredWidth = wrapper.clientWidth + loopWidth;
    let copies = 1;

    while (copies * sequenceWidth + (copies - 1) * gap < requiredWidth) {
      const clone = inner.cloneNode(true);
      clone.dataset.scrollerClone = "true";
      clone.setAttribute("aria-hidden", "true");
      scroller.appendChild(clone);
      copies += 1;
    }

    currentX = 0;
    scroller.style.transform = "translateX(0px)";
  };

  rebuildTrack();
  window.addEventListener("resize", rebuildTrack);

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const scrollVel = self.getVelocity();
      velocity = -scrollVel * 0.005; // flip scroll direction to match expected feel
    },
  });

  gsap.ticker.add(() => {
    if (!loopWidth) return;

    currentX += velocity + baseSpeed * direction;
    velocity *= decay;

    // Update direction during inertia
    if (Math.abs(velocity) > 0.01) {
      if (velocity > 0) direction = 1; // moving right
      else if (velocity < 0) direction = -1; // moving left
    }

    while (currentX <= -loopWidth) currentX += loopWidth;
    while (currentX >= 0) currentX -= loopWidth;

    scroller.style.transform = `translateX(${currentX}px)`;
  });
});
