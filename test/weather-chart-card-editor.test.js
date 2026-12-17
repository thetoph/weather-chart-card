import { afterEach, describe, expect, it } from 'vitest';
import '../src/weather-chart-card-editor.js';

const config = {
  entity: 'weather.home',
  forecast: {
    type: 'daily',
    style: 'style1',
    precipitation_type: 'rainfall',
  },
  units: {
    pressure: 'hPa',
  },
};

async function settle(editor) {
  await editor.updateComplete;
  await Promise.resolve();
  await editor.updateComplete;
}

async function createEditor() {
  const editor = document.createElement('weather-chart-card-editor');
  document.body.append(editor);
  await settle(editor);

  editor.hass = {
    states: {
      'weather.home': {},
      'weather.office': {},
      'sensor.temperature': {},
    },
  };
  editor.setConfig(config);
  await settle(editor);
  return editor;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('weather chart card editor', () => {
  it('updates config when the native weather entity select changes', async () => {
    const editor = await createEditor();
    const changes = [];
    editor.addEventListener('config-changed', (event) => changes.push(event.detail.config));

    const entitySelect = editor.shadowRoot.querySelector('select[aria-label="Weather entity"]');
    expect([...entitySelect.options].map((option) => option.value)).toEqual([
      '',
      'weather.home',
      'weather.office',
    ]);
    expect(entitySelect.value).toBe('weather.home');

    entitySelect.value = 'weather.office';
    entitySelect.dispatchEvent(new Event('change', { bubbles: true }));

    expect(changes.at(-1).entity).toBe('weather.office');
  });

  it('lets a user change forecast type and chart style with native radio controls', async () => {
    const editor = await createEditor();
    const changes = [];
    editor.addEventListener('config-changed', (event) => changes.push(event.detail.config));

    const hourlyRadio = editor.shadowRoot.querySelector('input[name="forecast-type"][value="hourly"]');
    hourlyRadio.click();
    expect(changes.at(-1).forecast.type).toBe('hourly');

    const secondStyleRadio = editor.shadowRoot.querySelector('input[name="chart-style"][value="style2"]');
    secondStyleRadio.click();
    expect(changes.at(-1).forecast.style).toBe('style2');
  });

  it('lets a user switch every settings page with native buttons', async () => {
    const editor = await createEditor();
    const tabs = [...editor.shadowRoot.querySelectorAll('.editor-tab')];
    for (const [index, page] of ['card', 'forecast', 'units', 'alternate'].entries()) {
      tabs[index].click();
      await settle(editor);
      expect(editor.currentPage).toBe(page);
      expect(tabs[index].getAttribute('aria-pressed')).toBe('true');
      expect(editor.shadowRoot.querySelector('.page-container.active')).not.toBeNull();
    }
  });
});
