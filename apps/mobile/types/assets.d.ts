/**
 * Static image asset modules resolved by Metro. Expo's generated types do
 * not declare image extensions, so importing `./logo.jpg` needs this ambient
 * declaration for TypeScript (`allowArbitraryExtensions` is off).
 */
declare module "*.jpg" {
  const source: number;
  export default source;
}

declare module "*.jpeg" {
  const source: number;
  export default source;
}

declare module "*.png" {
  const source: number;
  export default source;
}

declare module "*.webp" {
  const source: number;
  export default source;
}

declare module "*.gif" {
  const source: number;
  export default source;
}
