// Data finta per le prove: SESTANTE_OGGI=AAAA-MM-GG node --import ./test/finta.mjs test/test_engine.mjs
const oggi = process.env.SESTANTE_OGGI;
if (oggi) {
  const Vera = Date, scarto = new Vera(oggi + "T10:30:00").getTime() - Vera.now();
  class Finta extends Vera {
    constructor(...a) { if (a.length) super(...a); else super(Vera.now() + scarto); }
    static now() { return Vera.now() + scarto; }
  }
  globalThis.Date = Finta;
}
