// 鲸跃星河 • 30 seconds of original instrumental sound and ocean ambience.
// Run "node score.js". All instruments and effects are synthesized in memory.
(async () => {
  const fs = await import("node:fs");
  const rate = 48000, seconds = 30, frames = seconds * rate, tau = Math.PI * 2;
  const {sin, cos, exp, pow, sqrt, floor} = Math;
  const left = new Float64Array(frames), right = new Float64Array(frames);
  let seed = 0x37af1e09;
  function random() {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  }
  function smooth(x) {
    x = x < 0 ? 0 : x > 1 ? 1 : x;
    return x * x * (3 - 2 * x);
  }
  const hz = midi => 440 * pow(2, (midi - 69) / 12);
  function voice(start, duration, pan, generator) {
    const L = cos((1 + pan) * tau / 8), R = sin((1 + pan) * tau / 8);
    const first = Math.round(start * rate);
    const end = Math.min(frames, first + Math.round(duration * rate));
    for (let i = first; i < end; i++) {
      const x = generator((i - first) / rate);
      left[i] += x * L;
      right[i] += x * R;
    }
  }

  // Low, slowly pulsing strings. The high partials open as the whale ascends.
  function strings(start, end, key, gain, pan) {
    const freq = hz(key), bass = freq < 110, duration = end - start;
    for (let j = -1; j <= 1; j++) {
      const detune = j * (bass ? 0.0007 : 0.0026) + (random() - .5) * .00045;
      const inc = tau * freq * (1 + detune) / rate;
      const phase = tau * random(), phase2 = tau * random();
      let p = bass ? j * .5 : phase;
      const attack = (start === 0 ? .82 : .95) + random() * .38;
      const g = gain * (j === 0 ? .51 : .39);
      voice(start, duration, pan + j * (bass ? .16 : .46), t => {
        const drift = sin(1.83 * t + phase2) + .44 * sin(3.96 * t + phase);
        p += inc * (1 + drift * (bass ? .00034 : .0012));
        const swell = smooth(t / attack) * smooth((duration - t) / 1.48);
        const shine = bass ? 1 : .36 + .65 * smooth((start + t - 6) / 5);
        const bow = sin(p) + shine * (.31 * sin(2 * p + phase) +
          .17 * sin(3 * p + .42 * drift) + .076 * sin(4 * p + phase2) +
          .043 * sin(5 * p - .23 * drift) + .024 * sin(7 * p + phase));
        return g * swell * (.86 + .095 * drift) * bow;
      });
    }
  }
  // Minor opening, then A major at the surface. A second ascent begins at 18s.
  const harmony = [
    [0, 5.32, .77, [30,42,49,57,61,64,71]],
    [3.68, 8.41, .85, [26,38,45,54,61,64,69]],
    [6.92,10.72, .80, [28,40,47,52,57,66,71]],
    [9.08,13.58, .99, [33,45,52,59,61,64,76]],
    [11.98,15.60, .87, [32,44,47,52,59,66,71]],
    [13.94,17.46, .92, [26,38,45,54,61,64,69]],
    [15.88,18.78, .85, [28,40,47,52,57,66,71]],
    [17.14,20.78,1.14, [30,42,49,57,61,64,73]],
    [19.18,22.73,1.09, [26,38,45,54,61,64,69]],
    [21.16,24.76,1.14, [33,45,52,59,61,64,76]],
    [23.17,26.7, 1.02, [28,40,47,52,56,66,71]],
    [25.02,29.72, .88, [33,45,52,57,61,66,71]]
  ];
  for (const [a,b,v,keys] of harmony) {
    keys.forEach((k,i) => strings(a + i * .027, b, k,
      v * [.064,.085,.066,.06,.048,.041,.025][i],
      [0,.03,-.14,.18,-.31,.24,-.1][i]));
  }

  // A breathy, portamento call with a soft second throat resonance and reply.
  function whale(start, duration, freq, gain, pan) {
    let p = 0, rattle = 0;
    voice(start, duration, pan, t => {
      const u = t / duration;
      const breath = smooth(u / .23) * smooth((1-u) / .46);
      const inflection = .72 + .33 * smooth(u / .27) - .09 * smooth((u-.3)/.23)
        + .16 * smooth((u-.51)/.18) - .58 * smooth((u-.63)/.4);
      rattle += .048 * (2 * random() - 1 - rattle);
      const flutter = 1 + .009 * sin(22 * t + sin(3*t)) + .014 * sin(7.65*t);
      p += tau * freq * inflection * flutter * (1 + .007 * rattle) / rate;
      const rough = .48 * sin(.5 * p + .5 * sin(4.1*t));
      const call = sin(p + rough) + .39 * sin(2*p + rough) +
        .19 * sin(3*p + .87 * sin(3*t)) + .075 * sin(4*p + rough);
      return gain * breath * (call * (.92 + .074*sin(14*t) + .28*rattle) + .25*rattle);
    });
  }
  whale(.44, 3.93, 218, .093, -.21);
  whale(1.24, 4.08, 217, .026, .44);
  whale(5.11, 3.92, 145, .057, .25);
  whale(13.21, 4.48, 221, .028, -.31);
  whale(23.87, 4.82, 218, .035, .21);

  // Felt hammers on tuned glass. Give overtones different release times.
  function glass(start, key, volume, pan, tail = 1.14) {
    const f = hz(key), d = Math.min(6, tail * 6), omega = tau*f;
    const phase = random() * tau;
    let contact = 0;
    voice(start, d, pan, t => {
      contact += .29 * (random() * 2 - 1 - contact);
      const p = t * omega, decay = exp(-t / tail);
      const ring = .63 * sin(p + .013 * sin(12*t)) +
        .37 * sin(p * 1.0018) + decay * (.31 * sin(2.0024*p + phase) +
        .16 * sin(3.007*p) + decay * (.108*sin(4.021*p + phase) +
        .078*sin(5.044*p) + .047*sin(6.67*p)));
      return volume * smooth(t/.009) * smooth((d-t)/.22) *
        (decay * ring + .3 * contact * exp(-t*48));
    });
  }
  for (const [t,k,v,p] of [
    [1.01,61,42,.27], [2.51,64,39,-.26], [4.48,69,47,.23],
    [6.03,71,48,-.23], [6.55,76,42,.24], [7.06,73,46,-.22],
    [8.02,69,43,.21], [8.99,71,42,.12], [9.58,76,49,-.29],
    [10,57,79,-.22], [10,73,104,.06], [10.54,76,78,.15],
    [11.02,81,83,-.15], [11.76,83,55,.26], [12.03,85,61,.06],
    [12.98,80,77,-.17], [13.48,78,64,.22], [13.97,76,74,-.17],
    [14.48,71,54,.27], [14.97,73,88,-.08], [15.74,76,64,.19],
    [16.01,78,72,-.23], [16.95,71,83,-.02], [17.5,76,67,.19],
    [18,78,102,-.12], [18.73,81,76,.17], [19,85,70,-.11],
    [19.48,83,66,.19], [20,81,85,.08], [20.75,76,67,-.2],
    [21,78,76,.2], [21.5,81,57,-.11], [22,85,76,.04],
    [22.5,83,67,.22], [23,81,92,-.17], [23.5,76,62,.15],
    [24,80,86,-.19], [24.74,78,65,.21], [25.01,76,78,.12],
    [25.49,71,60,-.19], [26,69,82,.03], [26.03,76,49,.23],
    [26.09,81,36,-.26]
  ]) {
    glass(t, k, v * .00112, p, k>78 ? .95 : 1.29);
    glass(t+.38, k, v * .000215, -p * 1.91, .83);
  }
  // The spiral arm: an answering upper string line above a rolling arpeggio.
  const arms = [
    [54,61,66,69,73,69,66,61],
    [50,57,64,66,69,73,69,64],
    [57,64,69,71,76,73,71,64],
    [52,59,64,68,71,76,71,68]
  ];
  for (let bar=0; bar<arms.length; bar++) {
    const entry = 18 + 2*bar;
    const a = arms[bar];
    strings(entry-.59, entry+2.64, a[4], .049, -.36);
    strings(entry-.37, entry+2.76, a[2]+12, .028, .36);
    for (let step=0; step<8; step++) {
      const pan = .52*sin(tau*(step/8 + bar/4));
      const t = entry+step*.25+(step%2)*.013;
      glass(t,a[step], step%4===0 ? .056 : .038,pan,.6);
      glass(t+.375,a[step]+12,.011,-pan,.42);
    }
  }
  // Pinpricks of light are softly quantized to the pentatonic scale.
  for (let i=0;i<79;i++) {
    const k = [81,83,85,88,90,93,95,97][floor(8*random())];
    glass(9.92 + i * .204 + random()*.085, k,
      .007 + .012*random(), 1.64*random()-.82, .24 + .32*random());
  }

  // Filtered water currents, a rising sheet of foam and the breaking crest.
  function wash(a, length, attack, low, high, volume, pan) {
    const lo = 1-exp(-tau*low/rate), hi = 1-exp(-tau*high/rate);
    let l = 0, h = 0, slow = 0;
    const g = volume / sqrt(hi / 6);
    voice(a, length, pan, t => {
      const r = 2*random()-1;
      l += lo * (r-l); h += hi * (r-h);
      slow += .0016 * (random() * 2 - 1 - slow);
      const env = smooth(t/attack) * pow(smooth((length-t)/(length-attack)),1.85);
      return g * (h-l) * env * (.92 + 4*slow);
    });
  }
  for (const p of [-.79,.72]) {
    wash(0, 11.7, 3.2, 34, 211, .023, p);
    wash(.16, 9.97, 3.37, 95, 756, .007, p);
    wash(6.47, 4.84, 3.16, 74, 1120, .022, p);
    wash(8.04, 3.23, 1.85, 490, 3340, .013, p);
    wash(9.55, 2.7, .45, 27, 199, .047, p);
    wash(9.8, 1.83, .2, 185, 4621, .028, p);
    wash(9.93, 3.24, .51, 700, 7630, .013, p);
    wash(10.02, 18.81, 5.4, 430, 3540, .0044, p);
    wash(16.24, 5.02, 1.79, 240, 4410, .0068, p);
    wash(20.65, 6.28, 1.6, 270, 3170, .0057, p);
  }
  // Small pressure pulses among the bubbles and falling droplets.
  for (let i=0;i<660;i++) {
    const spray = i > 95;
    const a = spray ? 9.65 + random()*.52 + 2.3*pow(random(),3) : 9.67*random();
    const f = (spray ? 570 : 175) * pow(5, random());
    const life = (spray ? .009 : .032) * (.52 + random());
    const g = random()*(spray ? .013 : .009);
    voice(a, life*6, random()*1.7-.85, t => {
      const u = t/life;
      return g * smooth(u/.23) * exp(-u) * sin(tau*f*t*(1 + .086*u));
    });
  }
  voice(9.85, 2.73, 0, t =>
    .137 * smooth(t/.15) * smooth((2.73-t)/1.9) * exp(-t*1.6) *
    sin(tau*(55*t + 6.2*(1-exp(-7.6*t)))));

  // A damped 8-line orthogonal feedback network for the long stereo tail.
  const lines = [1847,2203,2587,2843,3167,3557,3943,4337].map(n=>new Float64Array(n));
  const taps = new Float64Array(8);
  let peak = 0, power = 0;
  for (let i=0;i<frames;i++) {
    let total = 0;
    for (let j=0;j<8;j++) {
      const b = lines[j];
      taps[j] += .41 * (b[i % b.length] - taps[j]);
      total += taps[j];
    }
    for (let j=0;j<8;j++) {
      const b = lines[j];
      b[i % b.length] = (j&1 ? left[i] : right[i]) * (j&2 ? .25 : -.25)
        + .836 * (taps[j] - .25 * total);
    }
    const fade = smooth(i/(rate*.33)) * smooth((frames-1-i)/(rate*4));
    const l = left[i] + .44 * (taps[1] - taps[4] + taps[2] + taps[6]);
    const r = right[i] + .44 * (taps[0] + taps[5] - taps[3] + taps[7]);
    left[i] = l * fade; right[i] = r * fade;
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
    power += (l*l + r*r)*fade*fade;
  }
  const drive = .153 / sqrt(power / (2*frames));
  const master = Math.min(.92, .795/Math.tanh(drive*peak));
  const data = Buffer.alloc(44 + frames*4);
  data.write("RIFF",0); data.writeUInt32LE(data.length-8,4);
  data.write("WAVEfmt ",8); data.writeUInt32LE(16,16);
  data.writeUInt16LE(1,20); data.writeUInt16LE(2,22);
  data.writeUInt32LE(rate,24); data.writeUInt32LE(rate*4,28);
  data.writeUInt16LE(4,32); data.writeUInt16LE(16,34);
  data.write("data",36); data.writeUInt32LE(frames*4,40);
  for (let i=0;i<frames;i++) {
    data.writeInt16LE(Math.round(32767*master*Math.tanh(drive*left[i])),44+4*i);
    data.writeInt16LE(Math.round(32767*master*Math.tanh(drive*right[i])),46+4*i);
  }
  const path = (await import("node:path")).join(process.cwd(),"score.wav");
  fs.writeFileSync(path, data);
  const wav = fs.readFileSync(path);
  let pk=0, clips=0, lsq=0, rsq=0, lr=0;
  const levels = [];
  const db = x=> +(20*Math.log10(x)).toFixed(2);
  for (let s=0; s<seconds; s++) {
    let total = 0;
    for (let i=rate*s; i<rate*(s+1); i++) {
      const l = wav.readInt16LE(44+4*i)/32768;
      const r = wav.readInt16LE(46+4*i)/32768;
      lsq+=l*l; rsq+=r*r; lr+=l*r; total+=l*l+r*r;
      pk = Math.max(pk, Math.abs(l), Math.abs(r));
      if (Math.abs(l)>=.9999 || Math.abs(r)>=.9999) clips++;
    }
    levels.push(db(sqrt(total/(2*rate))));
  }
  console.log({path, bytes:wav.length, sampleRate:wav.readUInt32LE(24),
    channels:wav.readUInt16LE(22), bits:wav.readUInt16LE(34),
    duration:wav.readUInt32LE(40)/wav.readUInt32LE(28),
    dBFS:db(pk), clips, correlation:+(lr/sqrt(lsq*rsq)).toFixed(2),
    rms:db(sqrt((lsq+rsq)/(2*frames))), levels});
})();
