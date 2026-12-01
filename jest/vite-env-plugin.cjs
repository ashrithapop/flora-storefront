/**
 * Changes Vite's `import.meta.env` to `globalThis.__VITE_ENV__`. Jest runs
 * CommonJS, which doesn't support import.meta. Tests can also change the value.
 */
module.exports = ({ types }) => ({
  visitor: {
    MemberExpression(path) {
      if (
        path.get('object').isMetaProperty() &&
        path.get('property').isIdentifier({ name: 'env' })
      ) {
        path.replaceWith(
          types.memberExpression(
            types.identifier('globalThis'),
            types.identifier('__VITE_ENV__'),
          ),
        );
      }
    },
  },
});
