// Only for the tests, and the editor. Apps compile the components themselves.
export default {
  compilerOptions: {
    // the server has to render the same way as the tests
    hmr: false,
    experimental: { async: true },
  },
}
