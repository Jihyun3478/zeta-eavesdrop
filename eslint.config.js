import js from '@eslint/js';
import perfectionist from 'eslint-plugin-perfectionist';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// 괄호 안의 숫자는 docs/convention.md의 장 번호다.

const SOURCE_FILES = ['src/**/*.{ts,tsx}'];

// (4, 5, 6) src 전체에서 쓰지 않는 문법
const FORBIDDEN_SYNTAX = [
  { selector: 'TSUnknownKeyword', message: 'unknown을 쓰지 않습니다.' },
  { selector: 'ExportDefaultDeclaration', message: 'export default 대신 이름을 붙여 내보냅니다.' },
  { selector: 'MethodDefinition[kind="set"]', message: 'setter 대신 하는 일이 드러나는 메서드를 만듭니다.' },
];

// (4) 객체지향 생활체조 2: domain에서만 막는다
const FORBIDDEN_ELSE = { selector: 'IfStatement[alternate]', message: 'else 대신 먼저 반환합니다.' };

// (3) 계층마다 import하면 안 되는 대상을 정한다
function forbidImports(folder, targets) {
  return {
    files: [`src/${folder}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: targets, message: `${folder}에서 import할 수 없는 대상입니다.` }] },
      ],
    },
  };
}

export default tseslint.config(
  { ignores: ['dist', 'docs'] },
  js.configs.recommended,

  // (1) 형식: 세미콜론, 따옴표, 들여쓰기, 줄 길이는 Prettier가 맡는다
  {
    plugins: { perfectionist },
    rules: {
      curly: ['error', 'all'],
      'perfectionist/sort-imports': [
        'error',
        {
          type: 'alphabetical',
          order: 'asc',
          ignoreCase: true,
          internalPattern: ['^@/.*'],
          groups: ['builtin', 'react', 'external', 'internal', ['parent', 'sibling', 'index'], 'unknown'],
          customGroups: [{ groupName: 'react', elementNamePattern: ['^react$', '^react-dom(/.*)?$'] }],
        },
      ],
    },
  },

  {
    files: SOURCE_FILES,
    extends: [tseslint.configs.recommended],
    languageOptions: { parserOptions: { projectService: true } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'no-restricted-syntax': ['error', ...FORBIDDEN_SYNTAX],
      // (2) 이름
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeLike', format: ['PascalCase'] },
        {
          selector: ['variable', 'parameter', 'classProperty', 'typeProperty'],
          types: ['boolean'],
          format: ['PascalCase'],
          prefix: ['is', 'has', 'can'],
        },
        {
          selector: ['variable', 'parameter', 'classProperty', 'typeProperty'],
          types: ['array'],
          format: null,
          custom: { regex: '(List|Array)$', match: false },
        },
      ],
      // (4) 메서드는 static을 먼저 쓴다
      '@typescript-eslint/member-ordering': [
        'error',
        { default: ['static-method', ['public-instance-method', 'private-instance-method']] },
      ],
      // (6) React
      'func-style': ['error', 'declaration', { allowArrowFunctions: true }],
      'object-shorthand': ['error', 'methods'],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      // (7) 그 밖의 규칙
      'no-console': 'error',
    },
  },

  forbidImports('domain', [
    'react',
    'react-dom',
    '**/application/**',
    '**/infra/**',
    '**/presentation/**',
    '**/entries/**',
  ]),
  forbidImports('application', ['react', 'react-dom', '**/infra/**', '**/presentation/**', '**/entries/**']),
  forbidImports('infra', ['react', 'react-dom', '**/presentation/**', '**/entries/**']),
  forbidImports('presentation', ['**/infra/**', '**/entries/**']),

  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-syntax': ['error', ...FORBIDDEN_SYNTAX, FORBIDDEN_ELSE],
      'no-restricted-globals': ['error', 'chrome', 'document', 'window'],
      'max-depth': ['error', 1],
    },
  },
);
