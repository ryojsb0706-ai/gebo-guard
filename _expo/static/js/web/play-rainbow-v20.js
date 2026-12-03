__d(function (_g, r, _i, a, _m, _e, d) {
  "use strict";

  function e(e) {
    return e && e.__esModule ? e : {
      default: e
    };
  }
  Object.defineProperty(_e, '__esModule', {
    value: !0
  }), Object.defineProperty(_e, "default", {
    enumerable: !0,
    get: function () {
      return v;
    }
  });
  var t = r(d[0]),
    o = r(d[1]);
  r(d[2]);
  var n = e(r(d[3])),
    s = e(r(d[4])),
    i = e(r(d[5])),
    l = e(r(d[6])),
    u = r(d[7]),
    c = e(r(d[8])),
    h = e(r(d[9])),
    f = e(r(d[10])),
    g = r(d[11]),
    p = r(d[12]),
    m = r(d[13]),
    b = r(d[14]),
    y = r(d[15]),
    x = r(d[16]);
  const S = 64,
    j = 92;
  const PORTRAIT_LEAD_TIME = .4;
  const portraitPoses = ["normal", "worry", "brace", "retch", "disgust", "puff"];
  const characters = ["yuri", "coco"];
  const facePath = (character, pose) => "/gebo-guard/assets/" + character + "-anime-" + pose + ".webp";

  function loadPortrait(character, pose) {
    const image = new Image();
    const url = facePath(character, pose);
    const ready = new Promise(resolve => {
      const finish = () => resolve(image.naturalWidth ? url : null);
      image.onload = () => typeof image.decode === "function" ? image.decode().then(finish, finish) : finish();
      image.onerror = finish;
    });
    image.src = url;
    return ready.then(source => [character + "-" + pose, source]);
  }

  let portraitLoad;
  function preloadPortraits() {
    if (!portraitLoad) {
      portraitLoad = Promise.all(characters.flatMap(character =>
        portraitPoses.map(pose => loadPortrait(character, pose))
      )).then(Object.fromEntries);
    }
    return portraitLoad;
  }

  function portraitExpression(game, character, time, approaching, failed, retchTime) {
    if (failed) return retchTime > .38 && retchTime < 3.45 ? "retch" : "brace";
    if (game.over) return "disgust";
    if (game.finished) return "relief";
    if ([game.hold, game.rush].some(note => note && !note.done &&
        m.activeCharacter(game.stage, note.time) === character)) return "puff";
    const reaction = game.portraitReactions[character];
    if (reaction && time - reaction.time < (reaction.expression === "worry" ? .30 : .18)) {
      return reaction.expression;
    }
    return approaching.has(character) ? "puff" : "normal";
  }

  function retchPose(t, failed, gauge, character) {
    const phase = character === "coco" ? .12 : 0;
    const q = Math.max(0, t - phase);
    const clamp = v => Math.max(0, Math.min(1, v));
    const smooth = v => {
      v = clamp(v);
      return v * v * (3 - 2 * v);
    };
    const pulse = (start, duration) => {
      const u = (q - start) / duration;
      return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
    };
    const heave = pulse(.56, .64) + .78 * pulse(1.43, .62) + .48 * pulse(2.32, .58);
    const bend = smooth((q - .35) / .36) * (1 - .64 * smooth((q - 3.1) / 1.35));
    const brace = pulse(0, .65);
    const tremor = failed ? Math.sin(q * 35) * heave : Math.sin(t * 12) * clamp((gauge - 75) / 25) * .3;
    return failed ? {
      q,
      heave,
      bend,
      brace,
      tremor,
      open: smooth((q - .52) / .16) * (1 - smooth((q - 3.1) / .4))
    } : {
      q,
      heave: 0,
      bend: 0,
      brace: 0,
      tremor,
      open: 0
    };
  }
  const rainbowColors = ["#ff597c", "#ff9b48", "#ffe663", "#75e587", "#4adeef", "#688dff", "#cc83ff"];
  function retchSpray(q, size, dir, character) {
    const gradientId = "rainbow-stream-" + character;
    const out = [(0, x.jsx)("defs", {
      children: (0, x.jsx)("linearGradient", {
        id: gradientId,
        x1: "0%",
        y1: "0%",
        x2: "0%",
        y2: "100%",
        children: rainbowColors.map((color, index) => (0, x.jsx)("stop", {
          offset: index / 6 * 100 + "%",
          stopColor: color
        }, color))
      })
    }, "colors")];
    for (const [b, start, power] of [[0, .76, 1], [1, 1.62, .76], [2, 2.51, .48]]) {
      const t = q - start;
      if (t >= 0 && t < .72) {
        const envelope = Math.min(1, t / .06, (.72 - t) / .15),
          L = size * (.025 + .23 * Math.min(1, t / .28)) * power,
          D = size * (.04 + .44 * Math.min(1, t / .31)),
          w = size * .044 * power * envelope;
        const d = "M 0 0 Q " + dir * L * .4 + " " + D * .12 + " " + dir * L + " " + D;
        out.push((0, x.jsx)("path", {
          d,
          stroke: "url(#" + gradientId + ")",
          strokeWidth: w * 2.4,
          strokeLinecap: "round",
          fill: "none",
          opacity: .98
        }, "flow" + b));
        out.push((0, x.jsx)("path", {
          d,
          stroke: "#fff8ff",
          strokeWidth: w * .32,
          strokeLinecap: "round",
          fill: "none",
          opacity: .65
        }, "highlight" + b));
      }
      for (let k = 0; k < 24; k++) {
        const a = t - k * .016;
        if (a < 0 || a > .75) continue;
        const jitter = Math.sin(k * 17.13 + b * 2.3),
          vx = dir * (.55 + .21 * Math.cos(k * 3.7)) * power;
        const dx = size * (vx * a + jitter * .12 * a),
          dy = size * (.23 * power * a + 1.1 * a * a),
          rr = size * (.009 + .011 * Math.abs(Math.sin(k * 9.1))) * power;
        out.push((0, x.jsx)("ellipse", {
          cx: dx,
          cy: dy,
          rx: rr,
          ry: rr * (1 + a),
          fill: rainbowColors[(k + b * 2) % 7],
          opacity: Math.min(1, (.75 - a) * 4) * .9
        }, b * 30 + k));
      }
    }
    return out;
  }
  function v() {
    const e = (0, t.useLocalSearchParams)(),
      v = (0, b.getStage)(Number(e.stage)),
      C = "1" === e.auto,
      T = (0, t.useRouter)(),
      k = (0, u.useSafeAreaInsets)(),
      {
        width: E,
        height: I
      } = (0, l.default)(),
      W = w(),
      {
        colors: z
      } = (0, y.useTheme)(),
      [, R] = (0, o.useState)(0),
      [portraitSources, setPortraitSources] = (0, o.useState)(null),
      [D, L] = (0, o.useState)("ready"),
      M = (0, o.useRef)("ready"),
      B = e => {
        M.current = e, L(e);
      },
      A = (0, o.useRef)(null),
      O = (0, o.useRef)(null),
      P = (0, o.useRef)(null),
      G = (0, o.useRef)(!1),
      F = (0, o.useRef)(null),
      V = k.top + 132,
      N = Math.max(130, .19 * I) + k.bottom,
      _ = Math.max(150, I - V - j - N),
      H = Math.min(.8 * E, .98 * _ / 1.2),
      $ = 1.2 * H,
      Y = V + (_ - $) / 2,
      X = V + _ + 46;
    if (!A.current) A.current = (0, m.createGame)(v);
    A.current.layout = {
      hitX: S,
      trackY: X,
      mouthX: E / 2,
      mouthY: Y + 200 * $ / 360
    };
    const q = () => {
        "playing" === M.current && O.current && (0, m.press)(A.current, O.current.now());
      },
      J = () => {
        "playing" === M.current && O.current && (0, m.release)(A.current, O.current.now());
      },
      K = () => {
        const e = A.current;
        P.current?.stop(), T.replace({
          pathname: "/results",
          params: {
            stage: String(v.id),
            score: String(e.score),
            combo: String(e.maxCombo),
            perfect: String(e.perfect),
            good: String(e.good),
            miss: String(e.miss),
            down: e.over ? e.yuriGauge >= 100 ? e.cocoGauge >= 100 ? "both" : "yuri" : "coco" : "",
            cleared: e.finished ? "1" : "0",
            run: `${Date.now()}-${Math.floor(1e6 * Math.random())}`
          }
        });
      },
      U = () => {
        if ("playing" !== M.current) return;
        const e = A.current;
        e.hold && (e.hold.done = !0, e.hold.holding = !1, e.hold = null), e.pressed = !1, O.current?.pause(), B("paused");
      },
      Q = () => {
        P.current?.stop(), O.current?.resume(), O.current = null;
      };
    (0, o.useEffect)(() => {
      let mounted = true;
      preloadPortraits().then(sources => {
        if (mounted) setPortraitSources(sources);
      });
      return () => { mounted = false; };
    }, []);
    (0, o.useEffect)(() => {
      if (D !== "playing" && D !== "ending") return;
      let e = 0,
        t = performance.now();
      const o = () => {
        const n = performance.now(),
          s = Math.min(.05, (n - t) / 1e3);
        t = n;
        const i = M.current,
          l = O.current,
          u = A.current;
        if (l && ("playing" === i || "ending" === i)) {
          const e = i === "ending" && u.over && u.endingStarted != null ? u.overAt + (n - u.endingStarted) / 1000 : l.now();
          u.t = e, C && "playing" === i && (0, m.autoplay)(u, e), (0, m.update)(u, e, s), "playing" === i && (u.over || u.finished) && (u.over && (u.endingStarted = n, P.current?.stop()), B("ending")), "ending" === M.current && !G.current && e - (u.over ? u.overAt : u.finishAt) > (u.over ? 5.0 : 2.8) && (G.current = !0, K()), R(e => e + 1 & 65535);
        }
        e = requestAnimationFrame(o);
      };
      return e = requestAnimationFrame(o), () => cancelAnimationFrame(e);
    }, [D]), (0, o.useEffect)(() => {
      const e = F.current;
      if (!e || !e.addEventListener) return;
      const t = e => {
          e.preventDefault();
          for (let t = 0; t < e.changedTouches.length; t++) q();
        },
        o = e => {
          e.preventDefault(), 0 === e.touches.length && J();
        },
        n = e => {
          e.preventDefault(), q();
        },
        s = e => {
          "Space" !== e.code && "KeyJ" !== e.code || e.repeat || (e.preventDefault(), q());
        },
        i = e => {
          "Space" !== e.code && "KeyJ" !== e.code || J();
        },
        l = () => document.hidden && U();
      return e.addEventListener("touchstart", t, {
        passive: !1
      }), e.addEventListener("touchend", o, {
        passive: !1
      }), e.addEventListener("touchcancel", o, {
        passive: !1
      }), e.addEventListener("mousedown", n), window.addEventListener("mouseup", J), window.addEventListener("keydown", s), window.addEventListener("keyup", i), document.addEventListener("visibilitychange", l), () => {
        e.removeEventListener("touchstart", t), e.removeEventListener("touchend", o), e.removeEventListener("touchcancel", o), e.removeEventListener("mousedown", n), window.removeEventListener("mouseup", J), window.removeEventListener("keydown", s), window.removeEventListener("keyup", i), document.removeEventListener("visibilitychange", l);
      };
    }, []), (0, o.useEffect)(() => () => Q(), []);
    const Z = A.current,
      ee = O.current ? Z.t : -1,
      rules = m.dangerRules(v.id),
      te = 60 / v.bpm,
      re = (E - S) / v.travel,
      oe = e => S + (e - ee) * re;
    const se = Math.round(10 * Math.min(1, Z.gauge / 100)) / 10,
      ie = Z.pressed || ee - Z.lastPress < .14 || !!Z.hold || !!Z.rush,
      ae = ee > 0 ? ee / te % 1 : 1,
      le = 6 * -Math.abs(Math.sin(ae * Math.PI)),
      de = Math.max(0, 1 - (ee - Z.lastMiss) / .35),
      ue = de > 0 ? 9 * Math.sin(90 * ee) * de : 0,
      ce = ee >= Z.warnAt && ee < Z.warnUntil,
      he = v.id === b.STAGES.length,
      fe = [];
    const approaching = new Set();
    let nextTarget;
    for (let e = Z.cursor; e < Z.notes.length; e++) {
      const t = Z.notes[e],
        o = oe(t.time);
      if (o > E + 40 && t.time - ee > PORTRAIT_LEAD_TIME) break;
      if (D === "playing" && !t.done && !Z.over && !Z.finished && t.time - ee <= PORTRAIT_LEAD_TIME) {
        const target = m.activeCharacter(v, t.time);
        approaching.add(target);
        nextTarget ??= target;
      }
      if (o > E + 40) continue;
      if (!t.done) if ("tap" === t.type) fe.push((0, x.jsx)(i.default, {
        style: [W.tap, {
          left: o - 24,
          backgroundColor: m.activeCharacter(v, t.time) === "yuri" ? "#f88bbd" : "#74aaff"
        }],
        testID: "note-tap"
      }, t.id));else {
        const e = Math.max(S, o),
          n = oe(t.end),
          l = Math.max(48, n - e + 24);
        "hold" === t.type ? fe.push((0, x.jsx)(i.default, {
          style: [W.hold, {
            left: e - 24,
            width: l
          }, t.holding && W.holdOn],
          testID: "note-hold",
          children: (0, x.jsx)(s.default, {
            style: W.noteTxt,
            numberOfLines: 1,
            children: "\u9577\u62bc\u3057"
          })
        }, t.id)) : fe.push((0, x.jsx)(i.default, {
          style: [W.rush, {
            left: e - 24,
            width: l
          }],
          testID: "note-rush",
          children: (0, x.jsxs)(s.default, {
            style: W.rushTxt,
            numberOfLines: 1,
            children: ["\u9023\u6253\uff01 ", t.taps, "/", t.need]
          })
        }, t.id));
      }
    }
    const ge = Z.judge ? ee - Z.judge.at : 9,
      pe = "playing" === D && ee < Z.firstTime;
    const progress = Math.max(0, Math.min(1, ee / Math.max(1, Z.endTime)));
    const ongoingNote = Z.hold || Z.rush;
    const activeCharacter = Z.over
      ? (Z.yuriGauge >= 100 ? "yuri" : "coco")
      : ongoingNote ? m.activeCharacter(v, ongoingNote.time) : nextTarget ?? m.activeCharacter(v, ee);
    const activeName = activeCharacter === "yuri" ? "ユリ" : "ココ";
    const switchPeriod = rules.switchBeats * te;
    const switchLeft = switchPeriod ? Math.max(1, Math.ceil((switchPeriod - Math.max(0, ee) % switchPeriod) / te)) : 0;
    const activeAccent = activeCharacter === "yuri" ? "#ff91c0" : "#8abfff";
    return (0, x.jsxs)(i.default, {
      style: W.root,
      testID: "play-screen",
      children: [(0, x.jsxs)(i.default, {
        style: [W.fill, {
          transform: [{
            translateX: ue
          }]
        }],
        children: [(0, x.jsx)(f.default, {
          stage: v
        }), (0, x.jsx)(i.default, {
          pointerEvents: "none",
          style: [W.fill, {
            backgroundColor: z.onSurface,
            opacity: .07 * (1 - ae)
          }]
        }), (0, x.jsxs)(i.default, {
          ref: F,
          style: [W.input, {
            top: V
          }],
          testID: "play-input-area",
          children: [(0, x.jsxs)(i.default, {
            pointerEvents: "none",
            style: {
              position: "absolute",
              left: (E - Math.min(.96 * E, H * rules.characters.length)) / 2,
              top: Y - V,
              width: Math.min(.96 * E, H * rules.characters.length),
              height: $,
              transform: [{
                translateY: Z.over ? 0 : le
              }]
            },
            children: [...rules.characters.map((character, index) => {
              const size = Math.min(H, .96 * E / rules.characters.length);
              const active = character === activeCharacter;
              const gauge = character === "yuri" ? Z.yuriGauge : Z.cocoGauge;
              const failed = Z.over && gauge >= 100;
              const pose = retchPose(Z.over ? ee - Z.overAt : Math.max(0, ee), failed, gauge, character);
              const expression = portraitExpression(Z, character, ee, approaching, failed, pose.q);
              const isPuff = expression === "puff";
              const relief = Z.portraitReactions[character];
              const exhale = expression === "relief" && relief
                ? Math.max(0, 1 - (ee - relief.time) / .18) : 0;
              const artPose = expression === "relief" ? "normal" : expression;
              const source = portraitSources?.[character + "-" + artPose]
                || portraitSources?.[character + "-" + (isPuff ? "brace" : "normal")]
                || facePath(character, "normal");
              const reacting = Z.over && !failed;
              const reactionTime = Math.max(0, ee - Z.overAt);
              const recoil = reacting ? Math.min(1, reactionTime / .2) * (1 - .35 * Math.min(1, Math.max(0, reactionTime - 3.3) / .8)) : 0;
              const away = character === "yuri" ? -1 : 1;
              const breathing = failed || reacting || Z.finished ? 0 : Math.sin(Math.max(0, ee) * 3 + index) * size * .009;
              const shake = isPuff ? Math.sin(ee * 52) : 0;
              const shiftX = size * (.035 * pose.bend + .009 * pose.tremor + away * .08 * recoil + .009 * shake);
              const shiftY = size * (.115 * pose.bend - .055 * pose.brace + .045 * pose.heave - .035 * recoil) + breathing + size * (isPuff ? -.038 + .004 * Math.cos(ee * 52) : -.025 * exhale);
              const angle = 7 * pose.bend + 3 * pose.heave + pose.tremor + away * 9 * recoil + .9 * shake;
              const squash = 1 - .10 * pose.bend - .055 * pose.heave + .025 * pose.brace + .025 * recoil + (isPuff ? .025 : .014 * exhale);
              const originX = size / 2,
                originY = size * 2 / 3;
              const artWidth = size * 1.32,
                mx = originX,
                my = originY;
              const anchor = character === "yuri" ? [.50, expression === "retch" ? .63 : .60] : [.535, expression === "retch" ? .65 : .63];
              const artLeft = mx - artWidth * anchor[0],
                artTop = my - artWidth * anchor[1];
              const dir = character === "yuri" ? 1 : -1;
              const accent = character === "yuri" ? "#ff91c0" : "#8abfff";
              const status = failed ? "ダウン" : reacting ? "うっ…！" : Z.finished ? "セーフ！" : gauge >= 80 ? "危険！" : active ? "ガード対象" : "待機中";
              return (0, x.jsxs)(i.default, {
                style: {
                  position: "absolute",
                  left: index * size,
                  top: ($ - size * 1.2) / 2,
                  width: size,
                  height: size * 1.2,
                  overflow: "visible"
                },
                children: [(0, x.jsx)("div", {
                  style: {
                    position: "absolute",
                    left: "8%",
                    right: "8%",
                    top: "12%",
                    bottom: "7%",
                    borderRadius: "45% 45% 25% 25%",
                    background: Z.finished ? "radial-gradient(ellipse,rgba(255,225,100,.36),transparent 72%)" : active && !Z.over ? "radial-gradient(ellipse," + accent + "50,transparent 72%)" : "transparent",
                    pointerEvents: "none"
                  }
                }), (0, x.jsxs)("div", {
                  style: {
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    transformOrigin: originX + "px " + originY + "px",
                    transform: "translate(" + shiftX + "px," + shiftY + "px) rotate(" + angle * .52 + "deg) scale(1," + squash + ")",
                    willChange: failed || isPuff ? "transform" : "auto"
                  },
                  children: [(0, x.jsx)("img", {
                    src: source,
                    "data-character": character,
                    "data-expression": expression,
                    alt: character === "yuri" ? "ユリ" : "ココ",
                    style: {
                      position: "absolute",
                      width: artWidth,
                      height: artWidth,
                      left: artLeft,
                      top: artTop,
                      clipPath: "inset(0 0 6% 0)",
                      imageRendering: "auto",
                      opacity: active || failed || reacting || Z.finished ? 1 : .88,
                      filter: failed ? "saturate(" + (.86 - .19 * pose.bend) + ")" : reacting ? "saturate(.88)" : "none"
                    }
                  }), failed ? (0, x.jsx)("svg", {
                    "data-testid": "mouth-stream",
                    width: size,
                    height: size * 1.2,
                    viewBox: "0 0 " + size + " " + size * 1.2,
                    style: {
                      position: "absolute",
                      left: 0,
                      top: 0,
                      overflow: "visible",
                      pointerEvents: "none"
                    },
                    children: (0, x.jsx)("g", {
                      transform: "translate(" + mx + " " + my + ")",
                      children: retchSpray(pose.q, size, dir, character)
                    })
                  }) : null]
                }), active && !Z.over && !Z.finished ? (0, x.jsx)(h.default, {
                  guard: ie,
                  size
                }) : null, (0, x.jsxs)("div", {
                  style: {
                    position: "absolute",
                    left: "50%",
                    bottom: 2,
                    transform: "translateX(-50%)",
                    whiteSpace: "nowrap",
                    padding: "4px 9px",
                    borderRadius: 12,
                    border: "1px solid " + (active && !Z.over ? accent : "#ffffff36"),
                    background: "rgba(12,15,33,.87)",
                    color: failed ? "#ff8c96" : reacting ? "#ffe4bd" : Z.finished ? "#ffe28a" : accent,
                    fontSize: Math.max(10, Math.min(13, size * .075)),
                    fontWeight: 800,
                    textAlign: "center",
                    pointerEvents: "none",
                    boxShadow: active && !Z.over ? "0 0 12px " + accent + "55" : "none"
                  },
                  children: [character === "yuri" ? "ユリ" : "ココ", " · ", status]
                })]
              }, character);
            })]
          }), (0, x.jsxs)(i.default, {
            pointerEvents: "none",
            style: [W.track, {
              top: V + _ - V,
              height: j
            }],
            children: [(0, x.jsx)(i.default, {
              style: W.trackLine
            }), (0, x.jsx)("div", {
              style: {
                position: "absolute",
                left: S - 1,
                top: 0,
                bottom: 0,
                width: 2,
                background: activeAccent,
                opacity: .65
              }
            }), fe, (0, x.jsx)(i.default, {
              style: [W.hitRing, {
                borderColor: ie ? z.perfect : activeAccent
              }, ie && W.hitRingOn],
              testID: "hit-marker",
              children: (0, x.jsx)(s.default, {
                style: W.hitTxt,
                children: activeName
              })
            })]
          }), (0, x.jsxs)(i.default, {
            pointerEvents: "none",
            style: [W.pad, {
              height: N,
              paddingBottom: k.bottom
            }, ie && W.padOn],
            testID: "tap-pad",
            children: [(0, x.jsx)(s.default, {
              style: W.padTxt,
              children: Z.rush ? "\u9023\u6253\uff01\u9023\u6253\uff01" : Z.hold ? "\u306f\u306a\u3055\u306a\u3044\u3067\uff01" : "\u3053\u3053\u3092\u30bf\u30c3\u30d7\uff01"
            }), (0, x.jsx)(s.default, {
              style: W.padSub,
              children: "\u30bf\u30c3\u30d7\uff1d\u30ac\u30fc\u30c9 \uff0f \u9577\u62bc\u3057\uff1d\u304c\u307e\u3093 \uff0f \u9023\u6253\uff1d\u30e9\u30c3\u30b7\u30e5"
            })]
          })]
        }), (0, x.jsx)(i.default, {
          pointerEvents: "none",
          style: W.fill,
          children: Z.particles.filter(e => !e.slime).map((e, t) => (0, x.jsx)(i.default, {
            style: {
              position: "absolute",
              left: e.x - e.size / 2,
              top: e.y - e.size / 2,
              width: e.size,
              height: e.size,
              borderRadius: e.slime ? e.size / 2 : 3,
              backgroundColor: e.color,
              opacity: 1 - e.life / e.max
            }
          }, t))
        }), ge < .6 && Z.judge ? (0, x.jsx)(s.default, {
          pointerEvents: "none",
          testID: "judgment-text",
          style: [W.judge, {
            top: X - j - 36,
            color: Z.judge.color,
            opacity: 1 - ge / .6,
            transform: [{
              scale: ge < .12 ? 1.5 - 4 * ge : 1
            }]
          }],
          children: Z.judge.text
        }) : null, Z.combo >= 3 ? (0, x.jsxs)(i.default, {
          pointerEvents: "none",
          style: [W.combo, {
            top: V + 6
          }],
          testID: "combo-display",
          children: [(0, x.jsx)(s.default, {
            style: W.comboNum,
            children: Z.combo
          }), (0, x.jsx)(s.default, {
            style: W.comboTxt,
            children: "COMBO"
          })]
        }) : null, Z.rush ? (0, x.jsxs)(i.default, {
          pointerEvents: "none",
          style: [W.rushBanner, {
            top: Y + .1 * $
          }],
          testID: "rush-banner",
          children: [(0, x.jsx)(s.default, {
            style: W.rushBig,
            children: "\u7dca\u6025\u30b2\u30ed\u30e9\u30c3\u30b7\u30e5\uff01"
          }), (0, x.jsx)(i.default, {
            style: W.rushBar,
            children: (0, x.jsx)(i.default, {
              style: [W.rushFill, {
                width: `${Math.min(100, Z.rush.taps / Z.rush.need * 100)}%`
              }]
            })
          }), (0, x.jsxs)(s.default, {
            style: W.rushCount,
            testID: "rush-count",
            children: [Z.rush.taps, " / ", Z.rush.need]
          })]
        }) : null, ce ? (0, x.jsxs)(i.default, {
          pointerEvents: "none",
          style: W.fill,
          children: [(0, x.jsx)(i.default, {
            style: [W.fill, {
              borderWidth: he ? 10 : 5,
              borderColor: z.miss,
              opacity: Math.floor(8 * ee) % 2 ? 1 : .3,
              backgroundColor: he ? z.miss : "transparent"
            }, he && {
              opacity: Math.floor(8 * ee) % 2 ? .25 : .08
            }]
          }), (0, x.jsxs)(i.default, {
            style: [W.warnBanner, {
              top: Y + 10
            }],
            testID: "warning-banner",
            children: [(0, x.jsx)(s.default, {
              style: W.warnTxt,
              children: he ? "\uff01\uff01\u8b66\u544a\uff01\uff01" : "\uff01\u6ce8\u610f\uff01"
            }), (0, x.jsx)(s.default, {
              style: W.warnSub,
              children: he ? "\u7279\u5927\u306e\u6ce2\u304c\u6765\u308b\uff01\u9023\u6253\u3067\u8010\u3048\u308d\uff01" : "\u9023\u6253\u306e\u6e96\u5099\uff01"
            })]
          })]
        }) : null, pe ? (0, x.jsx)(s.default, {
          pointerEvents: "none",
          style: [W.center, {
            top: Y + .35 * $
          }],
          testID: "countdown-text",
          children: ee < Z.firstTime - 2 * te ? "READY\u2026" : "GO!!"
        }) : null, "ending" === D && (!Z.over || ee - Z.overAt > 3.85) ? (0, x.jsxs)(i.default, {
          pointerEvents: "none",
          style: [W.endBanner, {
            top: Y + .3 * $
          }],
          testID: "end-banner",
          children: [(0, x.jsx)(s.default, {
            style: [W.endTxt, {
              color: Z.over ? z.slime : z.perfect
            }],
            children: Z.over ? "GAME OVER" : "STAGE CLEAR!"
          }), (0, x.jsx)(s.default, {
            style: W.endSub,
            children: Z.over ? Z.yuriGauge >= 100 && Z.cocoGauge >= 100 ? "2人ともダウン…" : activeName + "を守りきれなかった…" : "2人とも無事！ スコア " + Z.score.toLocaleString()
          })]
        }) : null]
      }), (0, x.jsxs)(i.default, {
        style: [W.hud, {
          paddingTop: k.top + 6,
          height: V
        }],
        children: [(0, x.jsxs)(i.default, {
          style: W.hudRow,
          children: [(0, x.jsxs)(i.default, {
            style: W.flex,
            children: [(0, x.jsxs)(s.default, {
              style: W.stageName,
              numberOfLines: 1,
              children: ["STAGE ", v.id, "\u3000", v.name]
            }), (0, x.jsx)(s.default, {
              style: W.score,
              testID: "score-display",
              children: Z.score.toLocaleString()
            })]
          }), (0, x.jsx)(n.default, {
            testID: "pause-button",
            onPress: U,
            style: W.pauseBtn,
            hitSlop: 8,
            children: (0, x.jsx)(s.default, {
              style: W.pauseTxt,
              children: "\u2161"
            })
          })]
        }), ...rules.characters.map(character => {
          const idx = character === "coco",
            name = idx ? "ココ" : "ユリ",
            val = idx ? Z.cocoGauge : Z.yuriGauge,
            active = character === activeCharacter;
          return (0, x.jsxs)(i.default, {
            style: W.gaugeRow,
            children: [(0, x.jsx)(s.default, {
              style: [W.gaugeLabel, {
                color: idx ? "#367acb" : "#db538d"
              }],
              children: (active ? "▶ " : "") + name
            }), (0, x.jsx)(i.default, {
              style: W.gauge,
              children: (0, x.jsx)(i.default, {
                style: [W.gaugeFill, {
                  width: `${val}%`,
                  backgroundColor: val >= 80 ? z.miss : idx ? "#619cfa" : "#ef83b2"
                }]
              })
            }), (0, x.jsx)(s.default, {
              style: W.gaugeVal,
              children: Math.round(val) + "%"
            })]
          }, name);
        }), (0, x.jsx)(s.default, {
          style: {
            fontSize: 11,
            fontWeight: "bold",
            color: Z.over ? z.miss : activeAccent,
            textAlign: "center"
          },
          children: Z.over ? "ガード失敗" : Z.finished ? "ステージクリア！" : ee - Z.chainAt < 1.2 ? "もらいゲロ連鎖！" : `${activeName}をガード！${switchLeft ? ` ／ ${switchLeft}拍後に${activeCharacter === "yuri" ? "ココ" : "ユリ"}へ` : ""}${rules.chain ? " ／ 連鎖注意" : ""}`
        }), (0, x.jsx)("div", {
          style: {
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: "#ffffff18"
          },
          children: (0, x.jsx)("div", {
            style: {
              height: "100%",
              width: progress * 100 + "%",
              background: activeAccent
            }
          })
        })]
      }), "ready" === D ? (0, x.jsxs)(n.default, {
        style: W.overlay,
        onPress: () => {
          if (!portraitSources) return;
          (0, p.unlockAudio)();
          const e = new p.GameClock();
          e.start(.35), O.current = e, A.current = (0, m.createGame)(v);
          const t = new p.Music(v.id, v.bpm, v.bars);
          t.start(e.t0), P.current = t, G.current = !1, B("playing");
        },
        disabled: !portraitSources,
        testID: "tap-to-start",
        children: [(0, x.jsx)(s.default, {
          style: W.ovStage,
          children: v.id === b.STAGES.length ? "FINAL BOSS" : `STAGE ${v.id}`
        }), (0, x.jsx)(s.default, {
          style: W.ovTitle,
          children: v.title
        }), (0, x.jsxs)(s.default, {
          style: W.ovMeta,
          children: [v.genre, " \u30fb ", v.bpm, " BPM"]
        }), (0, x.jsx)(s.default, {
          style: W.ovGo,
          children: portraitSources ? "タップしてスタート！" : "イラストを読み込み中…"
        }), (0, x.jsx)(s.default, {
          style: W.ovHint,
          children: "\u97f3\u304c\u9cf4\u308a\u307e\u3059\uff08\u30de\u30ca\u30fc\u30e2\u30fc\u30c9\u89e3\u9664\u63a8\u5968\uff09"
        })]
      }) : null, "paused" === D ? (0, x.jsx)(i.default, {
        style: W.overlay,
        testID: "pause-menu",
        children: (0, x.jsxs)(i.default, {
          style: W.pauseCard,
          children: [(0, x.jsx)(s.default, {
            style: W.ovTitle,
            children: "\u30dd\u30fc\u30ba\u4e2d"
          }), (0, x.jsx)(g.ArcadeButton, {
            testID: "pause-resume-button",
            label: "\u518d\u958b\u3059\u308b",
            onPress: () => {
              (0, p.unlockAudio)(), O.current?.resume(), B("playing");
            }
          }), (0, x.jsx)(g.ArcadeButton, {
            small: !0,
            testID: "pause-retry-button",
            label: "\u3084\u308a\u76f4\u3059",
            bg: z.brandSecondary,
            fg: z.onBrandSecondary,
            onPress: () => {
              Q(), A.current = (0, m.createGame)(v), B("ready");
            }
          }), (0, x.jsx)(g.ArcadeButton, {
            small: !0,
            testID: "pause-stages-button",
            label: "\u30b9\u30c6\u30fc\u30b8\u9078\u629e\u3078",
            bg: z.brandTertiary,
            fg: z.onBrandTertiary,
            onPress: () => {
              Q(), T.replace("/stages");
            }
          }), (0, x.jsx)(g.ArcadeButton, {
            small: !0,
            testID: "pause-title-button",
            label: "\u30bf\u30a4\u30c8\u30eb\u3078",
            bg: z.surfaceTertiary,
            fg: z.onSurface,
            onPress: () => {
              Q(), T.replace("/");
            }
          }), (0, x.jsx)(g.VolumeRow, {
            kind: "bgm",
            label: "BGM"
          }), (0, x.jsx)(g.VolumeRow, {
            kind: "sfx",
            label: "\u52b9\u679c\u97f3"
          })]
        })
      }) : null, ((0, p.getCtx)(), null)]
    });
  }
  const w=(0,y.makeStyles)(e=>({root:{flex:1,backgroundColor:e.surface,overflow:"hidden"},fill:{position:"absolute",left:0,right:0,top:0,bottom:0},flex:{flex:1},input:{position:"absolute",left:0,right:0,bottom:0,touchAction:"none",userSelect:"none",WebkitUserSelect:"none",WebkitTouchCallout:"none"},track:{position:"absolute",left:0,right:0,backgroundColor:e.track,borderTopWidth:2,borderBottomWidth:2,borderColor:e.brandPrimary,justifyContent:"center",overflow:"hidden"},trackLine:{position:"absolute",left:0,right:0,height:4,backgroundColor:e.border},tap:{position:"absolute",width:48,height:48,borderRadius:24,backgroundColor:e.brandPrimary,borderWidth:3,borderColor:e.onSurface},hold:{position:"absolute",height:48,borderRadius:24,backgroundColor:e.perfect,borderWidth:4,borderColor:e.onSurface,justifyContent:"center",paddingLeft:14},holdOn:{borderColor:e.slime},noteTxt:{color:e.onBrandSecondary,fontWeight:"900",fontSize:13},rush:{position:"absolute",height:60,borderRadius:16,backgroundColor:e.slime,borderWidth:4,borderColor:e.onSurface,justifyContent:"center",paddingLeft:14},rushTxt:{color:e.onSlime,fontWeight:"900",fontSize:15},hitRing:{position:"absolute",left:30,width:68,height:68,borderRadius:34,borderWidth:5,borderColor:e.onSurface,alignItems:"center",justifyContent:"center",backgroundColor:"transparent"},hitRingOn:{borderColor:e.perfect,transform:[{scale:1.12}]},hitTxt:{color:e.onSurface,fontSize:11,fontWeight:"900"},pad:{position:"absolute",left:0,right:0,bottom:0,alignItems:"center",justifyContent:"center",backgroundColor:e.scrim,borderTopWidth:3,borderTopColor:e.brandSecondary},padOn:{backgroundColor:e.surfaceTertiary},padTxt:{color:e.onSurface,fontSize:26,fontWeight:"900"},padSub:{color:e.muted,fontSize:11,marginTop:6},judge:{position:"absolute",left:0,right:0,textAlign:"center",fontSize:40,fontWeight:"900",textShadowColor:e.surface,textShadowOffset:{width:3,height:3},textShadowRadius:0},combo:{position:"absolute",right:16,alignItems:"flex-end"},comboNum:{color:e.perfect,fontSize:40,fontWeight:"900",lineHeight:44,textShadowColor:e.surface,textShadowOffset:{width:2,height:3},textShadowRadius:0},comboTxt:{color:e.onSurface,fontSize:13,fontWeight:"900"},rushBanner:{position:"absolute",left:24,right:24,alignItems:"center",backgroundColor:e.scrim,borderRadius:18,padding:12,borderWidth:3,borderColor:e.slime},rushBig:{color:e.slime,fontSize:26,fontWeight:"900"},rushBar:{width:"100%",height:14,borderRadius:7,backgroundColor:e.surfaceTertiary,marginTop:8,overflow:"hidden"},rushFill:{height:"100%",backgroundColor:e.slime},rushCount:{color:e.onSurface,fontWeight:"900",marginTop:4,fontSize:18},warnBanner:{position:"absolute",left:0,right:0,alignItems:"center",backgroundColor:e.miss,paddingVertical:10},warnTxt:{color:e.onError,fontSize:34,fontWeight:"900",letterSpacing:4},warnSub:{color:e.onError,fontSize:14,fontWeight:"900"},center:{position:"absolute",left:0,right:0,textAlign:"center",color:e.perfect,fontSize:48,fontWeight:"900",textShadowColor:e.surface,textShadowOffset:{width:3,height:4},textShadowRadius:0},endBanner:{position:"absolute",left:16,right:16,alignItems:"center",backgroundColor:e.scrim,borderRadius:20,paddingVertical:16},endTxt:{fontSize:34,fontWeight:"900",textAlign:"center"},endSub:{color:e.onSurface,fontSize:16,fontWeight:"900",marginTop:4},hud:{position:"absolute",left:0,right:0,top:0,paddingHorizontal:16,backgroundColor:e.scrim,borderBottomWidth:3,borderBottomColor:e.brandPrimary},hudRow:{flexDirection:"row",alignItems:"center"},stageName:{color:e.brandSecondary,fontWeight:"900",fontSize:13},score:{color:e.onSurface,fontWeight:"900",fontSize:28,lineHeight:32},pauseBtn:{width:48,height:48,borderRadius:14,backgroundColor:e.surfaceTertiary,alignItems:"center",justifyContent:"center",borderWidth:2,borderColor:e.onSurface},pauseTxt:{color:e.onSurface,fontSize:20,fontWeight:"900"},gaugeRow:{flexDirection:"row",alignItems:"center",gap:8,marginTop:6},gaugeLabel:{color:e.miss,fontWeight:"900",fontSize:13,width:60},gauge:{flex:1,height:14,borderRadius:7,backgroundColor:e.surfaceTertiary,overflow:"hidden",borderWidth:2,borderColor:e.onSurface},gaugeFill:{height:"100%",borderRadius:5},gaugeVal:{color:e.onSurface,fontWeight:"900",width:44,textAlign:"right",fontSize:13},overlay:{position:"absolute",left:0,right:0,top:0,bottom:0,backgroundColor:e.scrim,alignItems:"center",justifyContent:"center",padding:24},ovStage:{color:e.brandPrimary,fontWeight:"900",fontSize:18,letterSpacing:3},ovTitle:{color:e.onSurface,fontWeight:"900",fontSize:26,textAlign:"center",marginVertical:6},ovMeta:{color:e.muted,fontWeight:"700",fontSize:14},ovGo:{color:e.perfect,fontWeight:"900",fontSize:30,marginTop:32},ovHint:{color:e.muted,fontSize:12,marginTop:8},pauseCard:{width:"100%",maxWidth:380,backgroundColor:e.surfaceSecondary,borderRadius:24,padding:20,gap:10,borderWidth:3,borderColor:e.brandPrimary},silent:{position:"absolute",bottom:4,left:0,right:0,textAlign:"center",color:e.muted,fontSize:10}}))},751,[756,12,104,245,188,109,269,271,761,762,764,763,765,766,767,758,6]);
__d(function(g,_r,_i,a,m,_e,d){"use strict";function t(t){return t&&t.__esModule?t:{default:t}}Object.defineProperty(_e,'__esModule',{value:!0}),Object.defineProperty(_e,"default",{enumerable:!0,get:function(){return F}});var i=_r(d[0]),e=_r(d[1]),l=t(_r(d[2])),s=t(_r(d[3])),x=_r(d[4]),h=t(x),r=_r(d[5]);function o({id:t}){return 1===t?(0,r.jsxs)(x.G,{children:[[40,130,260,350].map((t,i)=>(0,r.jsxs)(x.G,{children:[(0,r.jsx)(x.Line,{x1:t,y1:0,x2:t,y2:90+i%2*20,stroke:"#2A0A05",strokeWidth:3}),(0,r.jsx)(x.Ellipse,{cx:t,cy:130+i%2*20,rx:30,ry:42,fill:"#E8261B",opacity:.95}),(0,r.jsx)(x.Rect,{x:t-22,y:88+i%2*20,width:44,height:8,fill:"#1A0A05"}),(0,r.jsx)(x.Rect,{x:t-22,y:164+i%2*20,width:44,height:8,fill:"#1A0A05"}),(0,r.jsx)(x.Text,{x:t,y:140+i%2*20,fontSize:26,fontWeight:"bold",fill:"#FFF3C4",textAnchor:"middle",children:["\u9152","\u796d","\u5bb4","\u9152"][i]})]},t)),(0,r.jsx)(x.Rect,{x:0,y:600,width:390,height:244,fill:"#5A2A12",opacity:.75}),(0,r.jsx)(x.Rect,{x:0,y:600,width:390,height:14,fill:"#8B4A22"})]}):2===t?(0,r.jsxs)(x.G,{children:[(0,r.jsx)(x.Polygon,{points:"195,60 0,700 120,700",fill:"#FF5FD2",opacity:.18}),(0,r.jsx)(x.Polygon,{points:"195,60 390,700 270,700",fill:"#3CE0FF",opacity:.18}),(0,r.jsx)(x.Polygon,{points:"195,60 160,800 240,800",fill:"#FFE14D",opacity:.12}),(0,r.jsx)(x.Circle,{cx:195,cy:60,r:44,fill:"#D8D8F0"}),[0,1,2,3,4].map(t=>(0,r.jsx)(x.Line,{x1:155,y1:36+12*t,x2:235,y2:36+12*t,stroke:"#8C8CB0",strokeWidth:2},t)),[30,90,300,360].map((t,i)=>(0,r.jsx)(x.Text,{x:t,y:240+60*i,fontSize:30,fill:"#FFFFFF",opacity:.35,textAnchor:"middle",children:"\u266a"},t))]}):3===t?(0,r.jsxs)(x.G,{children:[[0,50,95,150,215,260,320].map((t,i)=>(0,r.jsxs)(x.G,{children:[(0,r.jsx)(x.Rect,{x:t,y:300-i%3*70,width:48,height:400,fill:"#0A1A33"}),[0,1,2,3,4,5].map(e=>(0,r.jsx)(x.Rect,{x:t+8+e%2*18,y:320-i%3*70+30*e,width:10,height:12,fill:"#FFE14D",opacity:(e+i)%3?.7:.15},e))]},t)),(0,r.jsx)(x.Rect,{x:0,y:640,width:390,height:204,fill:"#050A14"}),[0,1,2,3].map(t=>(0,r.jsx)(x.Rect,{x:20+100*t,y:720,width:60,height:8,fill:"#FFFFFF",opacity:.6},t)),(0,r.jsx)(x.Rect,{x:0,y:0,width:390,height:70,fill:"#FFE14D",opacity:.9}),(0,r.jsx)(x.Text,{x:195,y:48,fontSize:30,fontWeight:"bold",fill:"#1A1A1A",textAnchor:"middle",children:"TAXI \u7a7a\u8eca"})]}):4===t?(0,r.jsxs)(x.G,{children:[(0,r.jsx)(x.Rect,{x:95,y:150,width:200,height:460,rx:8,fill:"#6B3A1E",stroke:"#2A1408",strokeWidth:8}),(0,r.jsx)(x.Rect,{x:115,y:175,width:160,height:190,rx:6,fill:"#7E4626"}),(0,r.jsx)(x.Rect,{x:115,y:385,width:160,height:190,rx:6,fill:"#7E4626"}),(0,r.jsx)(x.Circle,{cx:265,cy:390,r:10,fill:"#FFD23F"}),[0,1,2,3,4,5,6].map(t=>(0,r.jsx)(x.Rect,{x:60*t-10,y:0,width:24,height:844,fill:t%2?"#7CFF4F":"#FF3DD2",opacity:.08,transform:"skewX(-20)"},t)),(0,r.jsx)(x.Rect,{x:0,y:610,width:390,height:234,fill:"#3A2A22"}),(0,r.jsx)(x.Path,{d:"M40 680 q30 -24 60 0 v14 h-60 Z M290 690 q30 -24 60 0 v14 h-60 Z",fill:"#E8365A"})]}):(0,r.jsxs)(x.G,{children:[Array.from({length:9}).map((t,i)=>(0,r.jsxs)(x.G,{children:[(0,r.jsx)(x.Line,{x1:48*i,y1:0,x2:48*i,y2:844,stroke:"#FFFFFF",strokeOpacity:.1,strokeWidth:2}),(0,r.jsx)(x.Line,{x1:0,y1:96*i,x2:390,y2:96*i,stroke:"#FFFFFF",strokeOpacity:.1,strokeWidth:2})]},i)),(0,r.jsx)(x.Rect,{x:268,y:420,width:90,height:110,rx:10,fill:"#F4F7F6"}),(0,r.jsx)(x.Ellipse,{cx:300,cy:600,rx:78,ry:36,fill:"#FFFFFF"}),(0,r.jsx)(x.Ellipse,{cx:300,cy:596,rx:56,ry:22,fill:"#BFE6D8"}),(0,r.jsx)(x.Path,{d:"M232 600 Q240 690 300 700 Q360 690 368 600 Z",fill:"#E9F0EE"}),Array.from({length:8}).map((t,i)=>(0,r.jsx)(x.Polygon,{points:`${52*i},0 ${52*i+26},0 ${52*i},26`,fill:"#FF3D5A",opacity:.8},i)),(0,r.jsx)(x.Text,{x:20,y:120,fontSize:20,fontWeight:"bold",fill:"#FF3D5A",opacity:.8,children:"WC \u25b6 FINAL"})]})}function c({stage:t}){return(0,r.jsxs)(s.default,{style:l.default.absoluteFill,pointerEvents:"none",testID:`stage-bg-${t.id}`,children:[(0,r.jsx)(i.LinearGradient,{colors:t.colors,style:l.default.absoluteFill,start:{x:.5,y:0},end:{x:.5,y:1}}),(0,r.jsx)(h.default,{width:"100%",height:"100%",viewBox:"0 0 390 844",preserveAspectRatio:"xMidYMid slice",style:l.default.absoluteFill,children:(0,r.jsx)(o,{id:1+(t.id-1)%5})})]})}var F=(0,e.memo)(c)},764,[760,12,28,109,768,6]);