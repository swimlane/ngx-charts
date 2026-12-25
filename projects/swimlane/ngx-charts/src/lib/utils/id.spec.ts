import { id } from './id';

describe('id', () => {
  it('starts with a letter and only contains lowercase letters and digits', () => {
    expect(id()).toMatch(/^a[0-9a-z]+$/);
  });

  // A chart that updates every second asks for new ids for as long as the page is open.
  it('keeps returning new ids after more than 36^4 calls', () => {
    const count = 36 ** 4 + 1000;
    const ids = new Set<string>();

    for (let i = 0; i < count; i++) {
      ids.add(id());
    }

    expect(ids.size).toBe(count);
  });
});
