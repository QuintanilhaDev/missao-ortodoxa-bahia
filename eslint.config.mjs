import next from 'eslint-config-next/core-web-vitals';

const config = [
  { ignores: ['.next/**', 'node_modules/**', 'tests/shots/**', 'next-env.d.ts'] },
  ...next,
  {
    rules: {
      // imagens pequenas e já otimizadas em /public; a cena 3D não usa next/image
      '@next/next/no-img-element': 'off',
    },
  },
];

export default config;
