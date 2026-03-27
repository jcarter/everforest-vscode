import { Configuration } from "./interface";
import { getPalette } from "./palette";

export function getSemantic(configuration: Configuration, variant: string) {
  const palette = getPalette(configuration, variant);
  return {
    // General 
    operatorOverload: `${palette.orange}`,
    memberOperatorOverload: `${palette.orange}`,

    // JavaScript 
    "variable.defaultLibrary:javascript": `${palette.purple}`,
    "property.defaultLibrary:javascript": `${palette.purple}`,

    // JavaScript React 
    "variable.defaultLibrary:javascriptreact": `${palette.purple}`,
    "property.defaultLibrary:javascriptreact": `${palette.purple}`,

    // TypeScript 
    "class:typescript": `${palette.yellow}`,
    "interface:typescript": `${palette.yellow}`,
    "enum:typescript": `${palette.yellow}`,
    "enumMember:typescript": `${palette.blue}`,
    "namespace:typescript": `${palette.yellow}`,
    "variable.defaultLibrary:typescript": `${palette.purple}`,
    "property.defaultLibrary:typescript": `${palette.purple}`,

    // TypeScript React 
    "class:typescriptreact": `${palette.yellow}`,
    "interface:typescriptreact": `${palette.yellow}`,
    "enum:typescriptreact": `${palette.yellow}`,
    "enumMember:typescriptreact": `${palette.blue}`,
    "namespace:typescriptreact": `${palette.yellow}`,
    "variable.defaultLibrary:typescriptreact": `${palette.purple}`,
    "property.defaultLibrary:typescriptreact": `${palette.purple}`,

    // Python 
    "intrinsic:python": `${palette.purple}`,
    "module:python": `${palette.yellow}`,
    "class:python": `${palette.yellow}`,

    // Rust 
    "macro:rust": `${palette.aqua}`,
    "namespace:rust": `${palette.yellow}`,
    "selfKeyword:rust": `${palette.purple}`,

  };
}

