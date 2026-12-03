const scrollTo = (page, selector, block = "start") =>
  page.evaluate(([s, b]) => document.querySelector(s).scrollIntoView({ behavior: "smooth", block: b }), [selector, block]);
const scrollTop = page => page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
const press = async (page, key, times, gap = 250) => {
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(key);
    await page.waitForTimeout(gap);
  }
};

export default {
  title: "Back Row (LaunchPad Hacks)",
  root: "../dist",
  base: "/back-row/",
  settle: 2500,
  scenes: [
    {
      seconds: 14,
      say: "I make my slides on a laptop, half a metre from my eyes. Then I present them in a hall where the back row is almost twenty metres away.",
      action: async page => {
        await page.waitForTimeout(4000);
        await scrollTo(page, ".workspace");
      },
    },
    {
      seconds: 13,
      say: "Back Row is for students giving talks, and for the TAs who sit at the back. Here's a sample lecture in a 200-seat hall. Each bar is one row of seats.",
      action: async page => {
        await page.locator(".rows").hover();
      },
    },
    {
      seconds: 13,
      say: "Blue is readable, amber is borderline, and striped rust is unreadable. On this chart slide, from row nine back, only fourteen percent of the text is readable.",
      action: async page => {
        await page.mouse.move(5, 5);
        await press(page, "ArrowRight", 2, 600);
        await page.waitForTimeout(2500);
        await page.locator(".row").nth(8).hover();
      },
    },
    {
      seconds: 15,
      say: "Clicking row sixteen shows the slide roughly as that student sees it: blurred for eighteen and a half metres, and washed out by room light. The title survives. The labels don't.",
      action: async page => {
        await page.locator(".row").last().click();
        await page.mouse.move(5, 5);
      },
    },
    {
      seconds: 18,
      say: "The fix list says what to change. In this hall, text needs at least twenty-three point, and this chart has twenty-six pieces of text under that. The light grey takeaways drop to 1.8 to 1 contrast. The usual minimum is 4.5 to 1.",
      action: async page => {
        await page.keyboard.press("Escape");
        await scrollTo(page, ".fixes");
        await page.waitForTimeout(9000);
        await page.evaluate(() => window.scrollBy({ top: 280, behavior: "smooth" }));
      },
    },
    {
      seconds: 12,
      say: "Here's the lecture after following that list. Bigger labels, fewer ticks, dark text. Every row turns blue, and every slide is marked OK.",
      action: async page => {
        await scrollTop(page);
        await page.waitForTimeout(700);
        await page.click('[data-sample="lecture-fixed.pdf"]');
        await page.waitForFunction(() => document.querySelector("#deck-name").textContent.includes("fixed"));
        await page.waitForTimeout(500);
        await scrollTo(page, ".workspace");
        await page.waitForTimeout(800);
        await press(page, "ArrowRight", 2, 600);
      },
    },
    {
      seconds: 14,
      say: "I can also type in my own room. With twenty-four rows, the back row is twenty-six and a half metres away, and the back rows turn amber again.",
      action: async page => {
        await scrollTop(page);
        await page.waitForTimeout(700);
        await page.selectOption("#room", "custom");
        await page.waitForTimeout(800);
        await page.locator("#row-count").fill("24");
        await page.waitForTimeout(2500);
        await scrollTo(page, "#rows", "end");
      },
    },
    {
      seconds: 12,
      say: "Room light matters too. At twenty-five percent, even near-black text on white falls under 4.5 to 1.",
      action: async page => {
        await page.selectOption("#room", "hall");
        await scrollTop(page);
        await page.waitForTimeout(800);
        await page.locator("#ambient").focus();
        await press(page, "ArrowRight", 10, 300);
      },
    },
    {
      seconds: 18,
      say: "How it works: from the font size and the screen size, I work out the angle each line covers in your eye from every row. An arcminute is a sixtieth of a degree, and sixteen of them is the minimum in the HFES 100 ergonomics standard.",
      action: async page => {
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
        await page.waitForTimeout(1200);
        await page.click(".colophon summary");
        await page.waitForTimeout(300);
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
      },
    },
    {
      seconds: 12,
      say: "The limits: font size stands in for letter height, real rooms have side seats and slopes, and the blur is an illustration, not a model of anyone's eyes.",
    },
    {
      seconds: 9,
      say: "It all runs in your browser. Check your slides from the back row before you give the talk.",
      action: async page => {
        await scrollTop(page);
        await page.locator("#ambient").focus();
        await press(page, "ArrowLeft", 10, 60);
        await page.locator("#ambient").blur();
        await scrollTo(page, ".workspace");
      },
    },
  ],
};
