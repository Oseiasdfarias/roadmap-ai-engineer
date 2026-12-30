import { expect, test } from '@playwright/test';

// No celular a rota da abertura cabe inteira na tela: nada cortado, sem rolagem escondida e sem um nome em cima do outro.
for (const caminho of ['./', './en/']) {
  for (const width of [320, 360, 390, 760]) {
    test(`rota inteira na tela: ${caminho} em ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(caminho);
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(() => {
        const rolo = document.querySelector('.rota-rolo')!;
        const nomes = [...document.querySelectorAll('.rota-no .rot')].map((e) => {
          const faixa = document.createRange();
          faixa.selectNodeContents(e.lastChild!);
          const { left, right, top, bottom } = faixa.getBoundingClientRect();
          return { nome: e.lastChild!.textContent!, left, right, top, bottom };
        });
        const juntos = nomes.flatMap((a, i) =>
          nomes.slice(i + 1).filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).map((b) => `${a.nome} x ${b.nome}`),
        );
        const pagina = document.documentElement;
        const corta = getComputedStyle(rolo).overflowX !== 'visible' && rolo.scrollWidth > rolo.clientWidth;
        return { corta, sobra: pagina.scrollWidth - pagina.clientWidth, esq: Math.min(...nomes.map((n) => n.left)), dir: Math.max(...nomes.map((n) => n.right)), juntos, total: nomes.length };
      });
      expect(r.total).toBe(7);
      expect(r.juntos).toEqual([]);
      expect(r.esq).toBeGreaterThanOrEqual(0);
      expect(r.dir).toBeLessThanOrEqual(width);
      expect(r.corta).toBe(false);
      expect(r.sobra).toBeLessThanOrEqual(0);
    });
  }
}
