// Shareable links: the seven decisions live in the page address, e.g.
//   simulator.html?consent=optin&coverage=entrances&...
// Readable on purpose, so anyone can see what a link sets. Nothing about the visitor is stored.

const isValid = (model, variableId, optionId) =>
  !!optionId && !!model.variables.find((v) => v.id === variableId)?.options.some((o) => o.id === optionId);

function params(search) {
  try {
    return new URLSearchParams(search);
  } catch {
    return new URLSearchParams();
  }
}

/** Every variable is written, so a link means the same thing even if the defaults change later. */
export function configToSearch(config, model) {
  const p = new URLSearchParams();
  for (const v of model.variables) p.set(v.id, config[v.id]);
  return `?${p.toString()}`;
}

/** Each valid variable in the address wins; anything missing or unknown falls back to the default for that variable. */
export function searchToConfig(search, model) {
  const p = params(search);
  const config = { ...model.defaults };
  for (const v of model.variables) {
    const value = p.get(v.id);
    if (isValid(model, v.id, value)) config[v.id] = value;
  }
  return config;
}
