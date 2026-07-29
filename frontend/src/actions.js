let actions = {};

export function registerActions(newActions) {
  actions = { ...actions, ...newActions };
}

export function getActions() {
  return actions;
}
