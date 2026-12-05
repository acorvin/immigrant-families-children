<script>
  import { onMount } from 'svelte';
  import { createTown } from './lib/town.js';
  import { ASKS, LEGENDS, NATIONAL, STEPS, describe, ramp } from './lib/story.js';
  import STATES from './lib/states.json';

  let svgEl, stepsEl;
  let town;
  let u = $state(0);
  let cardOpacity = $state(Array(STEPS).fill(0));
  let fips = $state('00');
  let under6 = $state(false);
  let aspect = $state(1);
  let narrow = $state(false);
  let ready = $state(false);

  const state = $derived(STATES.find((s) => s.fips === fips));
  const measure = $derived(under6 ? state.u6 : state.all);
  const count = $derived(measure && measure.pct != null ? Math.round(measure.pct) : 0);
  const step = $derived(Math.round(u));
  const legend = $derived(LEGENDS[step] || null);
  const shownNow = $derived(u > 5.5 ? count : u > 2.55 ? NATIONAL : 0);
  const alt = $derived(describe(step, shownNow, state.name));
  const ages = $derived(under6 ? 'under 6' : '0 to 17');

  // The story position comes from where each page section sits on screen,
  // so it behaves the same inside an embedded frame.
  function place() {
    const secs = [...stepsEl.querySelectorAll('.step')];
    const y = window.scrollY, pos = y + window.innerHeight / 2;
    const cs = secs.map((s) => { const r = s.getBoundingClientRect(); return r.top + y + r.height / 2; });
    let p;
    if (pos <= cs[0]) p = 0;
    else if (pos >= cs[cs.length - 1]) p = cs.length - 1;
    else {
      let i = 0;
      while (i < cs.length - 2 && pos >= cs[i + 1]) i++;
      p = i + (pos - cs[i]) / (cs[i + 1] - cs[i]);
    }
    // the picture lingers on each page, then glides to the next one
    const i = Math.min(Math.floor(p), STEPS - 2);
    u = p >= STEPS - 1 ? STEPS - 1 : i + ramp(((p - i) - .22) / .56);
    // the text swaps cleanly: one card fades out before the next fades in
    cardOpacity = cs.map((_, k) => 1 - ramp((Math.abs(p - k) - .28) / .16));
  }

  $effect(() => {
    if (!ready) return;
    // reading these makes the picture redraw when the state or the story position changes
    town.draw(u, aspect, count);
  });

  onMount(() => {
    town = createTown(svgEl);
    const q = matchMedia('(max-width: 1000px)');
    let ticking = false;
    const measureFrame = () => { aspect = svgEl.clientWidth / Math.max(1, svgEl.clientHeight); };
    const rebuild = () => { narrow = q.matches; town.build(narrow); measureFrame(); place(); ready = true; };
    rebuild();
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; place(); });
    };
    const onResize = () => { if (q.matches !== narrow) rebuild(); else { measureFrame(); place(); } };
    // the frame's real shape drives every camera, so watch it directly
    const ro = new ResizeObserver(measureFrame);
    ro.observe(svgEl);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => { ro.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); };
  });

  const style = (k) => {
    const o = cardOpacity[k];
    return `opacity:${o.toFixed(3)};visibility:${o < 0.01 ? 'hidden' : 'visible'};pointer-events:${o > 0.6 ? 'auto' : 'none'}`;
  };
  const chips = [['54', 'West Virginia'], ['48', 'Texas'], ['36', 'New York'], ['06', 'California']];
</script>

<a class="skip" href="#states">Skip to the state selector</a>
<main class="story">
  <div class="stage">
    <div class="frame">
      <svg bind:this={svgEl} role="img" aria-label={alt} preserveAspectRatio="xMidYMid meet"></svg>
      <div class="asks" aria-hidden="true">
        {#each ASKS as t, k}<span style="opacity:{(ramp((u - 1.45 - .13 * k) / .18) * (1 - ramp((u - 2.5) / .3))).toFixed(3)}">{t}</span>{/each}
      </div>
      <div class="legend" class:on={legend} aria-hidden="true">
        {#if legend}{#each legend as [cls, text]}<span><i class="sw {cls}"></i>{text}</span>{/each}{/if}
      </div>
    </div>
    <p class="sr-only" aria-live="polite">{alt}</p>
  </div>

  <div class="steps" bind:this={stepsEl}>
    <section class="step">
      <div class="card" style={style(0)}>
        <p class="kicker">alexcorvin.io</p>
        <h1>One in Four</h1>
        <p>It's dusk in a town of one hundred windows, and every one of them is lit. Each window stands for one child out of every hundred growing up in the United States.</p>
        <p class="cue">Keep scrolling, and we'll knock on one of those windows.</p>
      </div>
    </section>
    <section class="step">
      <div class="card" style={style(1)}>
        <h2>Let's follow one window</h2>
        <p>See the thin ring around this one? We'll follow it all the way inside. This window is an illustration and doesn't stand for a real child. It's there to help picture what the numbers look like from inside one home.</p>
      </div>
    </section>
    <section class="step">
      <div class="card" style={style(2)}>
        <h2>Somebody's making dinner</h2>
        <p>Here's the room behind the glass. A parent is stirring a pot, a child is drawing at the table, and a cat is asleep on the rug.</p>
        <p>Every number in this story comes from the American Community Survey, which asks about each person in the homes it surveys. The numbers rest on three of its questions, and they appear over the window as the camera settles: where each person was born, whether each is a citizen, and whether each has health insurance.</p>
      </div>
    </section>
    <section class="step">
      <div class="card" style={style(3)}>
        <h2>Twenty-six of the hundred</h2>
        <p>Now let's step back out through the glass. Of the hundred windows in town, about 26 belong to children with at least one parent who was born in another country. They glow rose, and the window we've been following is one of them.</p>
        <p class="src">Source: KFF analysis of the 2024 American Community Survey, children ages 0 to 18.</p>
      </div>
    </section>
    <section class="step">
      <div class="card" style={style(4)}>
        <h2>Most of them are citizens</h2>
        <p>Of those 26 children, 23 are US citizens. Twelve have at least one parent who isn't a citizen, and eleven have a parent who's become one. The other three, drawn with a dotted outline, aren't citizens themselves.</p>
        <p class="src">Source: KFF, same survey and ages.</p>
      </div>
    </section>
    <section class="step">
      <div class="card" style={style(5)}>
        <h2>Health insurance in two blocks</h2>
        <p>Let's walk down the street to two more blocks, each with a hundred windows. In the first, every child is a citizen with citizen parents. In the second, every child is a citizen with at least one noncitizen parent. A pale window means a child who didn't have health insurance in 2024: 5 in 100 in the first block, 9 in 100 in the second.</p>
        <p>Most children in both blocks had coverage. The numbers show a difference between the blocks, but they can't tell us what causes it.</p>
        <p class="src">Source: KFF, same survey and ages.</p>
      </div>
    </section>
    <section class="step" id="states">
      <div class="card wide" style={style(6)}>
        <h2>Change the town to any state</h2>
        <p>The share isn't the same everywhere. Choose a state and the town redraws itself with that state's number of rose windows. The window we're following stays right where it is.</p>
        <div class="controls">
          <label for="state">State</label>
          <select id="state" bind:value={fips}>
            {#each STATES as s}<option value={s.fips}>{s.fips === '00' ? 'United States (all states)' : s.name}</option>{/each}
          </select>
          <label class="check"><input type="checkbox" bind:checked={under6}> Only children under 6</label>
        </div>
        <p class="chips" aria-label="Quick picks">
          {#each chips as [f, name]}<button type="button" onclick={() => (fips = f)}>{name}</button>{/each}
        </p>
        <p class="readout" aria-live="polite">
          {#if measure && measure.pct != null}
            <b>{state.name}</b>: about <b>{Math.round(measure.pct)}</b> in 100 children ({ages}) have a foreign-born parent in the home. Exact estimate {measure.pct.toFixed(1)}%, margin of error plus or minus {(Math.round(measure.moe * 10 + 1e-9) / 10).toFixed(1)} points.
          {:else}
            <b>{state.name}</b>: not enough sampled children to show a reliable figure.
          {/if}
        </p>
        <p class="note">
          {#if !measure || measure.pct == null}Shown as missing rather than estimated.
          {:else if measure.status === 'wide'}Less certain: this state's sample is small, so its margin of error is wider than 3 points.{/if}
        </p>
        <details><summary>How this count differs from the KFF figure</summary><p class="note">This map counts children ages 0 to 17 who live with a foreign-born parent, from Census Bureau microdata for the 2024 American Community Survey. That's a slightly different count from the KFF figure above, which covers ages 0 to 18 and classifies parents by their own citizenship, so the two shouldn't be compared directly. The margin shown is a 90 percent margin of error.</p></details>
        <p><a class="btn" href="data/one-in-four-state-table.csv" download>Download the state table (CSV)</a></p>
      </div>
    </section>
    <section class="step">
      <div class="card" style={style(7)}>
        <h2>What the data can't show</h2>
        <p>The curtains are drawn now. Everything in these numbers came from those three questions about each person, along with the ages and the relationships that tell us who is a child and who is a parent. None of it reaches what a family's evening is like, why they came, or how any one of these children feels about home.</p>
        <p>Each state's estimate comes from a sample, so small states have wider margins of error, and a state is left blank when too few children were sampled to give a reliable figure. The state figures also count only children who live with a parent.</p>
        <p>A difference between two groups, such as the insurance rates, doesn't prove what causes it.</p>
      </div>
    </section>
    <section class="step last">
      <div class="card wide" style={style(8)}>
        <h2>Where the numbers come from</h2>
        <p>The national figures cover ages 0 to 18. They come from KFF, <a href="https://www.kff.org/racial-equity-and-health-policy/children-of-immigrants-key-facts-on-health-coverage-and-care/">Children in Immigrant Families: Key Facts on Health Coverage and Care</a>, May 2026, which is based on the 2024 American Community Survey.</p>
        <p>The state figures cover ages 0 to 17. They come from the U.S. Census Bureau's <a href="https://www.census.gov/programs-surveys/acs/microdata.html">2024 American Community Survey 1-year Public Use Microdata Sample</a>, using children who live with a parent. The margins of error come from the Census Bureau's replicate weights.</p>
        <p><a class="btn" href="data/one-in-four-state-table.csv" download>Download the state table (CSV)</a></p>
        <p class="note">The followed window is illustrative and doesn't represent a real child. This is independent work with public data, and it isn't affiliated with or endorsed by KFF or the Census Bureau. The project's README explains the method and the limits in full.</p>
        <p class="note">&copy; 2026 Alex Corvin. All rights reserved.</p>
      </div>
    </section>
  </div>
</main>
<footer><p>alexcorvin.io</p></footer>
