/** One command shown as an editable JSON parameter box and a Run button. */
export interface JsonCommand {
  key: string;
  title: string;
  description: string;
  /** The starting parameters as JSON text; empty for a command that takes none. */
  sample: string;
  run: (json: string) => Promise<object>;
}

/**
 * Describes a command for {@link JsonCommandList}. The sample is type-checked against the
 * command's own parameter type, so a sample that drifts from the contract fails the build.
 */
export function jsonCommand<P>(definition: {
  key: string;
  title: string;
  description: string;
  sample?: P;
  call: (params: P) => Promise<object>;
}): JsonCommand {
  return {
    key: definition.key,
    title: definition.title,
    description: definition.description,
    sample: definition.sample === undefined ? '' : JSON.stringify(definition.sample, null, 2),
    run: (json) => definition.call((json.trim() ? JSON.parse(json) : undefined) as P),
  };
}
