import type { RJSFSchema, UiSchema } from '@rjsf/utils';

export const surveyBuilderSchema: RJSFSchema = {
  type: 'object',
  properties: {
    pages: {
      type: 'array',
      title: 'ページ',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', title: 'ページ識別名 (内部用)' },
          title: { type: 'string', title: 'ページタイトル' },
          description: { type: 'string', title: 'ページ説明文' },
          elements: {
            type: 'array',
            title: '質問',
            items: {
              type: 'object',
              required: ['type', 'name'],
              properties: {
                type: {
                  type: 'string',
                  title: '質問タイプ',
                  oneOf: [
                    { const: 'text', title: '一行テキスト' },
                    { const: 'dropdown', title: 'ドロップダウン' },
                    { const: 'checkbox', title: 'チェックボックス' },
                    { const: 'boolean', title: 'はい/いいえ' },
                    { const: 'comment', title: '複数行テキスト' },
                  ],
                },
                name: { type: 'string', title: '質問名 (データ識別用)' },
                title: { type: 'string', title: '質問タイトル' },
                description: { type: 'string', title: '質問説明文' },
                isRequired: { type: 'boolean', title: '回答必須', default: false },
              },
              dependencies: {
                type: {
                  oneOf: [
                    {
                      properties: {
                        type: { enum: ['text'] },
                      },
                    },
                    {
                      properties: {
                        type: { enum: ['dropdown'] },
                        choices: {
                          type: 'array',
                          title: '選択肢',
                          items: { type: 'string' },
                          default: ['選択肢1', '選択肢2'],
                        },
                      },
                      required: ['choices'],
                    },
                    {
                      properties: {
                        type: { enum: ['checkbox'] },
                        choices: {
                          type: 'array',
                          title: '選択肢',
                          items: { type: 'string' },
                          default: ['選択肢1', '選択肢2'],
                        },
                      },
                      required: ['choices'],
                    },
                    {
                      properties: {
                        type: { enum: ['boolean'] },
                        label: { type: 'string', title: '表示ラベル' },
                      },
                    },
                    {
                      properties: {
                        type: { enum: ['comment'] },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        required: ['name'],
      },
    },
  },
};

export const surveyBuilderUiSchema: UiSchema = {
  pages: {
    items: {
      'ui:order': ['name', 'title', 'description', 'elements'],
      elements: {
        items: {
          'ui:order': ['type', 'name', 'title', 'description', 'isRequired', 'choices', 'label'],
          choices: {
            'ui:options': {
              orderable: true,
            },
          },
        },
      },
    },
  },
};
