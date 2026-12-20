(function () {
  function initEcard() {
    const bgMusic = document.getElementById("bgMusic");
    const musicToggleBtn = document.getElementById("musicToggleBtn");
    const miniMusicBtn = document.getElementById("miniMusicBtn");
    const miniMusicIcon = document.getElementById("miniMusicIcon");
    const envelopeStage =
      document.getElementById("envelopeStage") ||
      document.querySelector(".envelope-stage");

    let userMuted = false;

    function updateMusicUI(playing) {
      const musicIcon = `
    <svg class="music-control-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 18V5l11-2v13"/>
      <circle cx="6" cy="18" r="3"/>
      <circle cx="17" cy="16" r="3"/>
      ${playing ? "" : '<path d="M3 3l18 18"/>'}
    </svg>
  `;

      if (musicToggleBtn) {
        musicToggleBtn.innerHTML = musicIcon;
        musicToggleBtn.classList.toggle("playing", playing);
        musicToggleBtn.setAttribute(
          "aria-label",
          playing ? "ปิดเพลง" : "เปิดเพลง",
        );
      }

      if (miniMusicIcon) {
        miniMusicIcon.innerHTML = musicIcon;
      }
    }

    function playMusicSafe() {
      if (!bgMusic || userMuted) return;
      bgMusic
        .play()
        .then(() => updateMusicUI(true))
        .catch(() => updateMusicUI(false));
    }

    function toggleMusic(e) {
      if (e) e.stopPropagation();
      if (!bgMusic) return;

      if (bgMusic.paused) {
        userMuted = false;
        playMusicSafe();
      } else {
        userMuted = true;
        bgMusic.pause();
        updateMusicUI(false);
      }
    }

    function runIntroCurtain() {
      const curtain = document.getElementById("introCurtain");
      if (!curtain) return;

      document.body.classList.add("intro-active");

      const finishIntro = () => {
        curtain.classList.add("is-finished");
        curtain.setAttribute("aria-hidden", "true");

        // รอให้ประตูเปิดและค่อย ๆ จางหายก่อน
        window.setTimeout(() => {
          document.body.classList.remove("intro-active");
        }, 500);

        // ลบฉากประตูเมื่อแอนิเมชันจบ
        window.setTimeout(() => {
          curtain.remove();
        }, 3300);
      };

      if (
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        finishIntro();
        return;
      }

      // ให้ฉากเต็มจอปรากฏนิ่งสั้น ๆ ก่อนเริ่มแยกออก
      window.setTimeout(() => {
        curtain.classList.add("is-opening");
        window.setTimeout(finishIntro, 1650);
      }, 350);
    }

    function setupScrollReveal() {
      const items = document.querySelectorAll(".reveal-item");
      if (!("IntersectionObserver" in window)) {
        items.forEach((el) => el.classList.add("visible"));
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
            }
          });
        },
        { threshold: 0.1 },
      );
      items.forEach((el) => observer.observe(el));
    }

    function openInvitation(e) {
      if (e) e.stopPropagation();

      const wrapper =
        document.getElementById("ecardWrapper") ||
        document.querySelector(".ecard-wrapper");
      const envelope =
        document.getElementById("envelope3D") ||
        document.querySelector(".envelope-3d");
      const innerContent =
        document.getElementById("innerContent") ||
        document.querySelector(".inner-content");

      if (wrapper) wrapper.classList.add("card-opened");
      if (envelope) envelope.classList.add("open");

      if (bgMusic && bgMusic.paused && !userMuted) {
        playMusicSafe();
      }

      if (innerContent) {
        innerContent.style.display = "block";

        requestAnimationFrame(() => {
          innerContent.classList.add("revealed");
          setupScrollReveal();

          // รอให้การ์ดเลื่อนขึ้นมาให้เห็นก่อน
          setTimeout(() => {
            innerContent.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }, 1800);
        });
      }
    }

    window.toggleMusic = toggleMusic;
    window.openInvitation = openInvitation;
    // ปุ่มลูกศรลอย กดแล้วเลื่อนลง
    const scrollFloatBtn = document.querySelector(".scroll-float-btn");

    if (scrollFloatBtn) {
      scrollFloatBtn.addEventListener("click", function (e) {
        e.stopPropagation();

        window.scrollBy({
          top: window.innerHeight * 0.75,
          behavior: "smooth",
        });
      });
    }

    if (musicToggleBtn) {
      musicToggleBtn.onclick = toggleMusic;
    }
    if (miniMusicBtn) {
      miniMusicBtn.onclick = toggleMusic;
    }
    if (envelopeStage) {
      envelopeStage.style.cursor = "pointer";
      envelopeStage.style.position = "relative";
      envelopeStage.style.zIndex = "50";
      envelopeStage.onclick = openInvitation;
    }

    runIntroCurtain();
    playMusicSafe();

    // ปฏิทินเดือนมีนาคม 2570 (เน้นวันที่ 14)
    try {
      const calContainer = document.getElementById("calendarDays");
      if (calContainer) {
        calContainer.innerHTML = "";
        const firstDay = new Date(2027, 2, 1).getDay();
        const totalDays = new Date(2027, 3, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
          const empty = document.createElement("div");
          empty.className = "cal-day empty";
          calContainer.appendChild(empty);
        }
        for (let d = 1; d <= totalDays; d++) {
          const cell = document.createElement("div");
          cell.className = "cal-day";
          cell.textContent = d;
          if (d === 14) cell.classList.add("is-wedding-day");
          calContainer.appendChild(cell);
        }
      }
    } catch (err) {
      console.warn("Calendar error:", err);
    }

    // Lightbox ขยายรูปแกลเลอรี
    const lightboxModal = document.getElementById("lightboxModal");
    const lightboxImg = document.getElementById("lightboxImg");
    document.querySelectorAll(".gallery-item").forEach((imgEl) => {
      imgEl.addEventListener("click", () => {
        if (!lightboxModal || !lightboxImg) return;
        lightboxImg.src = imgEl.src;
        lightboxModal.classList.add("active");
      });
    });
    if (lightboxModal) {
      lightboxModal.addEventListener("click", () => {
        lightboxModal.classList.remove("active");
      });
    }

    // นับถอยหลังสู่วันงาน
    const targetTime = new Date("2027-03-14T07:09:00").getTime();
    function updateCountdown() {
      const daysEl = document.getElementById("days");
      const hoursEl = document.getElementById("hours");
      const minutesEl = document.getElementById("minutes");
      const secondsEl = document.getElementById("seconds");
      if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

      const diff = Math.max(0, targetTime - Date.now());
      daysEl.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
      hoursEl.textContent = String(
        Math.floor((diff % 86400000) / 3600000),
      ).padStart(2, "0");
      minutesEl.textContent = String(
        Math.floor((diff % 3600000) / 60000),
      ).padStart(2, "0");
      secondsEl.textContent = String(
        Math.floor((diff % 60000) / 1000),
      ).padStart(2, "0");
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // ระบบส่งคำอวยพร Firebase + LINE Notification
    const wishForm = document.getElementById("wishForm");

    if (wishForm) {
      (async () => {
        try {
          const { initializeApp } =
            await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js");

          const { getFirestore, collection, addDoc, serverTimestamp } =
            await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");

          const firebaseConfig = {
            apiKey: "AIzaSyCRGKSXPSSGWbPrewBsKAVT75J45bK5nUo",
            authDomain: "e-card-wedding-cb2a5.firebaseapp.com",
            projectId: "e-card-wedding-cb2a5",
            storageBucket: "e-card-wedding-cb2a5.firebasestorage.app",
            messagingSenderId: "664748614240",
            appId: "1:664748614240:web:65a79208687d215da5d905",
            measurementId: "G-CBN06CSQ11",
          };

          const app = initializeApp(firebaseConfig);
          const db = getFirestore(app);

          const submitBtn = document.getElementById("submitBtn");
          const statusMessage = document.getElementById("statusMessage");

          wishForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("guestName").value.trim();
            const message = document
              .getElementById("guestMessage")
              .value.trim();

            // อ่าน Token จาก Turnstile
            const turnstileToken = wishForm.querySelector(
              '[name="cf-turnstile-response"]',
            )?.value;

            if (!name || !message) return;

            if (!turnstileToken) {
              if (statusMessage) {
                statusMessage.style.color = "#d87a90";
                statusMessage.textContent =
                  "กรุณายืนยันการตรวจสอบความปลอดภัยก่อนส่งคำอวยพรค่ะ";
              }
              return;
            }

            if (submitBtn) {
              submitBtn.disabled = true;
              submitBtn.innerHTML = "กำลังส่งคำอวยพร...";
            }

            if (statusMessage) {
              statusMessage.textContent = "";
            }

            try {
              // 1. บันทึกคำอวยพรลง Firestore ก่อน
              await addDoc(collection(db, "wedding_wishes"), {
                name,
                message,
                createdAt: serverTimestamp(),
              });

              // 2. ส่งข้อมูลไปยัง Cloudflare Worker
              try {
                const response = await fetch(
                  "https://np-wedding-line-noti.natthaporn040477.workers.dev/notify",
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      name,
                      message,
                      turnstileToken,
                    }),
                  },
                );

                if (!response.ok) {
                  throw new Error("LINE notification failed");
                }

                const result = await response.json();

                if (!result.success) {
                  throw new Error("Notification was not successful");
                }

                if (statusMessage) {
                  statusMessage.style.color = "#4b8b68";
                  statusMessage.textContent = "ขอบคุณสำหรับคำอวยพรนะคะ/ครับ 💕";
                }
              } catch (notifyError) {
                console.error("LINE notification error:", notifyError);

                if (statusMessage) {
                  statusMessage.style.color = "#b88645";
                  statusMessage.textContent =
                    "บันทึกคำอวยพรเรียบร้อยแล้ว แต่ระบบแจ้งเตือนขัดข้องค่ะ";
                }
              }

              wishForm.reset();
            } catch (err) {
              console.error("Firestore error:", err);

              if (statusMessage) {
                statusMessage.style.color = "#d87a90";
                statusMessage.textContent =
                  "เกิดข้อผิดพลาดในการบันทึก กรุณาลองใหม่อีกครั้ง";
              }
            } finally {
              // รีเซ็ต Turnstile เพื่อให้ส่งครั้งต่อไปได้
              if (window.turnstile) {
                window.turnstile.reset();
              }

              if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `
              <svg class="wish-icon" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2"/>
                <path d="M3 7 L12 13 L21 7"/>
                <path d="M8 16 L10 14"/>
                <path d="M16 16 L14 14"/>
              </svg>
              <span>ส่งคำอวยพร</span>
            `;
              }
            }
          });
        } catch (err) {
          console.warn("Firebase not ready:", err);
        }
      })();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEcard);
  } else {
    initEcard();
  }
})();
