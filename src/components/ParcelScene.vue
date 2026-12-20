<script setup>
import { ref } from 'vue'
import { PauseIcon, PlayIcon } from '@heroicons/vue/24/solid'
const paused = ref(false)
</script>

<template>
  <div class="scene" :class="{ paused }">
    <svg viewBox="0 0 700 550" aria-hidden="true" class="machine">
      <defs>
        <linearGradient id="rail" x2=".2" y2="1">
          <stop stop-color="white" />
          <stop offset="1" stop-color="#c6d5f5" />
        </linearGradient>
        <linearGradient id="front" x2=".1" y2="1">
          <stop stop-color="#447bff" />
          <stop offset="1" stop-color="#1440cc" />
        </linearGradient>
        <linearGradient id="edge" x1=".4" y1="0" x2="1" y2=".9">
          <stop stop-color="#285cee" />
          <stop offset="1" stop-color="#092b97" />
        </linearGradient>
        <linearGradient id="roller" x2="0" y2="1">
          <stop stop-color="#92a6d0" />
          <stop offset=".31" stop-color="#f7faff" />
          <stop offset=".52" stop-color="#dee8fb" />
          <stop offset=".88" stop-color="#8da2c9" />
          <stop offset="1" stop-color="#647da3" />
        </linearGradient>
        <linearGradient id="cardboard" x2=".95" y2=".3">
          <stop stop-color="#f5c38d" />
          <stop offset="1" stop-color="#e8a966" />
        </linearGradient>
        <linearGradient id="side" x2=".9" y2="1">
          <stop stop-color="#d98a44" />
          <stop offset="1" stop-color="#bc6d2c" />
        </linearGradient>
        <linearGradient id="lid" x1="0" y1="1" x2=".75" y2=".1">
          <stop stop-color="#ffe0b8" />
          <stop offset="1" stop-color="#ffc887" />
        </linearGradient>
        <linearGradient id="laser" x2="0" y2="1">
          <stop stop-color="#00d9ff" stop-opacity=".55" />
          <stop offset="1" stop-color="#21f5ff" stop-opacity=".05" />
        </linearGradient>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="glow" x="-60%" y="-60%" width="230%" height="230%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <g id="leg">
          <path fill="url(#edge)" d="M-8 46 12 35 38 49 38 58 18 69 -8 55Z" />
          <path fill="#426fff" d="M-8 46 12 35 38 49 18 60Z" />
          <path fill="#b1c4ed" d="M0-16 16-8V54L0 46Z" />
          <path fill="#7893c9" d="M16-8 30-16V46L16 54Z" />
        </g>
        <g id="parcel">
          <path fill="#1c3069" opacity=".52" filter="url(#glow)" d="M-98-46 0-101 99-46 0 10Z" />
          <path fill="url(#cardboard)" d="M-90-171 0-121V0L-86-47Q-90-49-90-54Z" />
          <path fill="url(#side)" d="M0-121 90-171V-54Q90-49 86-47L0 0Z" />
          <path fill="url(#lid)" d="M-90-171 -3-219Q0-221 3-219L90-171 0-121Z" />
          <path
            d="M-90-171 0-121 90-171M0-121V-1"
            fill="none"
            stroke="#fff0d8"
            stroke-width="1.5"
            opacity=".66"
          />
          <!-- Packing tape and folded seam -->
          <path fill="#2c67f9" d="M-58-189 32-139 58-153 -32-203Z" />
          <path
            fill="url(#edge)"
            d="M32-139 58-153V-119L54-120 50-115 45-115 41-110 36-110 32-105Z"
          />
          <path d="M-45-196 45-146V-114" fill="none" stroke="#0c399e" opacity=".5" />
          <path d="M32-139 58-153" stroke="#80beff" stroke-width="1.4" />
          <!-- Printed shipping label -->
          <g transform="matrix(1 -.55 0 1 13 -89)">
            <rect width="60" height="47" rx="3" fill="#fffaf1" />
            <path stroke="#3c4356" stroke-width="2.5" d="M5 6h23M5 11h16M40 10h15" />
            <path
              stroke="#111f3d"
              stroke-dasharray="1 2 3 1 2 2 1 2 4 1 1 2 2 1 3 3"
              stroke-width="17"
              d="M5 27H55"
            />
            <path stroke="#353e56" stroke-width="2" stroke-dasharray="3 1" d="M8 40H52" />
          </g>
          <g transform="matrix(1 .55 0 1 -64 -121)" fill="#754624">
            <path
              d="M0 11 19 0 38 11 19 22ZM0 15 17 25V43L0 33ZM21 25 38 15V22L21 32ZM21 36 38 26V33L21 43Z"
            />
            <path
              d="M-12 49v18m-5-13 5-6 5 6M0 49v18m-5-13 5-6 5 6M-18 70H6"
              fill="none"
              stroke="#754624"
              stroke-width="2.4"
            />
          </g>
          <path transform="matrix(1 -.55 1 .55 -45 -169)" fill="#fffcf5" d="M0 0h42v21H0Z" />
          <path
            transform="matrix(1 -.55 1 .55 -45 -169)"
            stroke="#604e43"
            stroke-width="2"
            d="M4 6h25M4 10h33M4 14h16"
          />
        </g>
      </defs>

      <!-- Registration marks and the animated path on the warehouse floor -->
      <g fill="none" stroke="#9abbff" stroke-width="2">
        <path
          d="M46 241h14m-7-7v14M609 60h12m-6-6v12M394 504h13m-6-6v12M662 344h12m-6-6v12M91 485h12m-6-6v12"
        />
        <path
          class="track"
          d="M132 491 3 421q-22-12 0-24l53-29M509 430l180-99q21-12 0-24l-45-24M91 303l172-94"
        />
      </g>
      <path d="M33 419 465 172 687 287 245 535Z" fill="#365abc" filter="url(#soft)" opacity=".2" />
      <path d="M57 414 468 185 658 285 247 518Z" fill="#214698" filter="url(#soft)" opacity=".22" />
      <use href="#leg" x="64" y="366" />
      <use href="#leg" x="213" y="448" />
      <use href="#leg" x="395" y="350" />
      <use href="#leg" x="594" y="241" />
      <!-- Rear rail and recessed roller bed -->
      <path fill="#7692c3" d="M30 355 470 113 670 223 230 465Z" />
      <path fill="#3f5c94" d="M33 355 470 115 470 137 51 368Z" />
      <path fill="#f8fbff" d="M29 355 470 112 484 120 43 363Z" />
      <g
        v-for="i in 26"
        :key="i"
        :transform="'translate(' + (24 + i * 16.6) + ' ' + (362 - i * 9.13) + ') skewY(28.81)'"
      >
        <rect width="191" height="17.5" rx="8" fill="url(#roller)" />
      </g>
      <path d="M44 343 473 108 484 114 52 352Z" fill="#fff" />
      <path
        d="M29 356Q29 345 42 344L230 448Q242 454 242 464L242 488Q242 498 230 492L40 388Q29 382 29 373Z"
        fill="url(#rail)"
      />
      <path
        d="M231 452 664 214Q673 209 673 221V246Q673 253 664 258L239 492Q242 488 242 471Q242 459 231 452Z"
        fill="#a2b9e7"
      />
      <path d="M232 448 655 214Q670 206 674 221L242 460Z" fill="white" />
      <path d="M241 466 673 228V247Q673 254 664 259L239 492Q243 484 241 466Z" fill="url(#edge)" />
      <path d="M30 365 228 475Q232 478 232 485V493L40 388Q30 382 30 373Z" fill="url(#front)" />
      <g
        v-for="i in 12"
        :key="'bolt' + i"
        :transform="'translate(' + (226 + i * 35.5) + ' ' + (489 - i * 19.5) + ')'"
      >
        <ellipse ry="4.7" rx="3.7" fill="#06267a" />
        <ellipse ry="3.4" rx="2.6" cy="-1" fill="#8bb3ff" />
      </g>
      <path d="M54 363 208 448" stroke="white" stroke-linecap="round" stroke-width="4" />
      <g fill="#fff" transform="translate(305 442) skewY(-29)">
        <path
          class="chevrons"
          v-for="i in 3"
          :key="i"
          :transform="'translate(' + i * 14 + ' 0)'"
          :style="{ '--i': i }"
          d="M0 0h5l-6 7 6 7H0l-6-7Z"
        />
      </g>

      <!-- Portal with an illuminated scanner -->
      <path d="M390 229 432 206V61L390 84Z" fill="url(#edge)" />
      <use href="#parcel" transform="translate(505 264) scale(.65)" />
      <path
        d="M376 28 413 6Q424 1 440 10L605 100Q618 107 624 117L582 141Q576 129 562 122L401 33Q390 26 376 28Z"
        fill="#548cff"
      />
      <path
        d="M583 140 624 117Q631 128 631 146V295L589 318V170Q589 154 583 140Z"
        fill="url(#edge)"
      />
      <path
        d="M363 210V54Q363 14 398 32L560 121Q589 136 589 170V319L554 300V170Q554 158 542 152L409 79Q397 73 397 86V229Z"
        fill="url(#front)"
        stroke="#5388ff"
        stroke-width="2"
      />
      <path
        d="M389 219V81Q389 59 410 70L544 144Q562 154 562 172V301"
        fill="none"
        stroke="#102fb0"
        stroke-width="5"
      />
      <path
        d="M389 215V81Q389 59 410 70L544 144Q562 154 562 172V295"
        fill="none"
        stroke="#81faff"
        stroke-width="3"
        class="beam"
      />
      <path fill="url(#laser)" d="M398 82Q399 75 410 80L541 152Q554 159 554 171V298L398 211Z" />
      <path class="scan" d="M397 117 554 203" stroke="#a6ffff" stroke-width="3" />
      <g transform="translate(604 162) skewY(-29)">
        <rect width="14" height="55" rx="7" fill="#092777" />
        <circle cx="7" cy="9" r="4" fill="#32fcb8" class="beam" />
        <circle cx="7" cy="26" r="4" fill="#4f81f4" />
        <circle cx="7" cy="43" r="4" fill="#4f81f4" />
        <path stroke="#8ebaff" stroke-width="3" d="M0 94h15M0 100h15M0 106h15" />
      </g>
      <g class="boxes">
        <use href="#parcel" transform="translate(316 365) scale(1.07)" />
        <use href="#parcel" transform="translate(167 418) scale(.55)" />
      </g>
      <g stroke="var(--color-primary)" stroke-width="2" fill="none">
        <path
          class="track"
          d="M152 127V183Q152 194 161 199L234 224M547 422V400Q547 388 536 382L481 352"
        />
        <g
          v-for="(point, i) in ['234 224', '481 352']"
          :key="i"
          :transform="'translate(' + point + ')'"
        >
          <circle r="11" class="pulse" />
          <circle fill="var(--color-primary)" r="6" stroke="white" />
        </g>
      </g>
    </svg>
    <div class="callout stock" aria-hidden="true">
      <span class="stamp"
        ><svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2.7"
        >
          <path d="m5 12 5 5 9-10" /></svg
      ></span>
      <div><strong>Stock updated</strong><span>+24 units</span></div>
    </div>
    <div class="callout order" aria-hidden="true">
      <span class="stamp"
        ><svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        >
          <path
            d="m2.5 6.8 9.5-5 9.5 5v10.4l-9.5 5-9.5-5ZM2.5 6.8l9.5 5 9.5-5M12 11.8v10.4M7.25 4.3l9.5 5v4"
          /></svg
      ></span>
      <div><strong>Order #1048</strong><span>Processing</span></div>
    </div>
    <button
      type="button"
      class="icon-btn pause"
      @click="paused = !paused"
      :aria-label="paused ? 'Play animation' : 'Pause animation'"
      :title="paused ? 'Play animation' : 'Pause animation'"
    >
      <PlayIcon v-if="paused" /><PauseIcon v-else />
    </button>
  </div>
</template>

<style scoped>
.scene {
  position: relative;
  isolation: isolate;
  container-type: inline-size;
  aspect-ratio: 700/550;
  width: 100%;
}
.machine {
  width: 100%;
  overflow: visible;
}
.track {
  stroke-dasharray: 6 6;
  animation: flow 4s linear infinite;
}
.boxes {
  animation: transport 6s ease-in-out infinite;
}
.scan {
  animation: scan 3s ease-in-out infinite;
}
.beam,
.chevrons {
  animation: light 1.8s ease-in-out infinite alternate;
  animation-delay: calc(var(--i, 0) * -350ms);
}
.pulse {
  animation: pulse 2.4s infinite;
  transform-origin: center;
  transform-box: fill-box;
}
.callout {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 1.9cqi;
  padding: 1.85cqi 2.7cqi 1.85cqi 1.95cqi;
  border: 1px solid white;
  background: #fffffff7;
  box-shadow:
    0 12px 34px #244c9e1f,
    0 2px 6px #1636730d;
  border-radius: 2.3cqi;
  font-size: 2.25cqi;
  line-height: 1.43;
  letter-spacing: -0.015em;
  animation: drift 5s ease-in-out infinite;
}
.callout strong {
  display: block;
  font-size: 2.5cqi;
  letter-spacing: -0.025em;
}
.stock {
  left: 8%;
  top: 11%;
  color: var(--color-success);
  font-weight: 650;
}
.stock strong,
.order strong {
  color: var(--color-ink);
}
.order {
  right: 6%;
  bottom: 11%;
  animation-delay: -2s;
  color: var(--color-primary);
  font-weight: 600;
}
.stamp {
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: 6.5cqi;
  height: 6.5cqi;
  background: #dcf9ec;
  color: white;
}
.stamp svg {
  width: 60%;
}
.stock svg {
  border-radius: 50%;
  padding: 0.45cqi;
  background: #0bb27b;
  animation: confirm-stock 6s var(--ease) infinite;
}
.stock svg path {
  stroke-dasharray: 22;
  animation: tick 6s var(--ease) infinite;
}
.order .stamp {
  background: var(--color-tint);
  color: var(--color-primary);
}
.pause {
  position: absolute;
  right: 0;
  bottom: -2%;
  background: #ffffff9c;
  border-color: #d6e3f9;
  width: 34px;
  min-height: 34px;
  border-radius: 50%;
  font-size: 12px;
}
.scene.paused * {
  animation-play-state: paused;
}
@keyframes confirm-stock {
  0%,
  55%,
  73%,
  100% {
    transform: scale(1);
  }
  60% {
    transform: scale(0.68);
  }
  66% {
    transform: scale(1.14);
  }
}
@keyframes tick {
  0%,
  55%,
  70%,
  100% {
    stroke-dashoffset: 0;
  }
  59%,
  61% {
    stroke-dashoffset: 22;
  }
}
@keyframes flow {
  to {
    stroke-dashoffset: 72;
  }
}
@keyframes transport {
  0%,
  100% {
    transform: translate(11px, -6px);
  }
  45%,
  65% {
    transform: translate(-9px, 5px);
  }
}
@keyframes drift {
  50% {
    transform: translateY(-7%);
  }
}
@keyframes light {
  from {
    opacity: 0.3;
  }
  to {
    opacity: 1;
  }
}
@keyframes pulse {
  0% {
    opacity: 0.95;
    transform: scale(0.6);
  }
  90%,
  100% {
    opacity: 0;
    transform: scale(1.8);
  }
}
@keyframes scan {
  0%,
  100% {
    transform: translateY(-24px);
    opacity: 0;
  }
  50% {
    transform: translateY(82px);
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pause {
    display: none;
  }
}
@container (max-width:470px) {
  .callout {
    font-size: 2.8cqi;
    gap: 1.5cqi;
  }
  .callout strong {
    font-size: 3cqi;
  }
  .stock {
    left: 3%;
  }
  .order {
    right: 4%;
    bottom: 12%;
  }
}
</style>
