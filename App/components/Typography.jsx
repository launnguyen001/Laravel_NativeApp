import { Text as RNText, TextInput as RNTextInput } from 'react-native';
import { useT } from '../lib/i18n';

// ---------------------------------------------------------------------------
// Translation-aware primitives.
//
// Screens import { Text, TextInput } from here instead of react-native so every
// visible string flows through the active language dictionary. Unknown strings
// (product names, user input, ...) are returned untouched.
// ---------------------------------------------------------------------------

function localizeNode(node, t) {
  if (typeof node === 'string') return t(node);
  if (typeof node === 'number') return node;
  if (Array.isArray(node)) {
    // When a line is built only from strings and numbers ("3 items", "Hi, Sam")
    // translate the joined sentence so patterns like "Hi, $1" can match.
    const simple = node.every((child) => typeof child === 'string' || typeof child === 'number');
    if (simple) return t(node.join(''));
    return node.map((child) => localizeNode(child, t));
  }
  return node;
}

export function Text({ children, ...props }) {
  const t = useT();
  return <RNText {...props}>{localizeNode(children, t)}</RNText>;
}

export function TextInput({ placeholder, ...props }) {
  const t = useT();
  return <RNTextInput {...props} placeholder={placeholder ? t(placeholder) : placeholder} />;
}

export default Text;
