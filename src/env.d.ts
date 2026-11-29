// Theme files are bundled as text (tsup `loader: { ".css": "text" }`, and a matching Vitest plugin).
declare module "*.css" {
  const css: string;
  export default css;
}
