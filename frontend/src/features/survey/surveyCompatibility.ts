export const SUPPORTED_QUESTION_TYPES = ['text', 'dropdown', 'checkbox', 'boolean', 'comment'] as const;

export type SupportedQuestionType = (typeof SUPPORTED_QUESTION_TYPES)[number];

export function isBuilderCompatible(questionsJson: any): boolean {
  if (!questionsJson || typeof questionsJson !== 'object') return false;

  // Root level: only title and pages are supported by v1 builder (title from survey table is used but questions_json can have it too)
  const rootKeys = Object.keys(questionsJson);
  // We strictly check pages and title/description if they are objects
  if (!Array.isArray(questionsJson.pages)) return false;

  for (const key of rootKeys) {
    if (key === 'pages') continue;
    if (typeof questionsJson[key] === 'object' && questionsJson[key] !== null) {
      // locale objects are not supported
      return false;
    }
  }

  for (const page of questionsJson.pages) {
    if (typeof page !== 'object' || page === null) return false;
    if (!Array.isArray(page.elements)) return false;

    // Page properties
    const pageKeys = Object.keys(page);
    for (const key of pageKeys) {
      if (key === 'elements') continue;
      if (typeof page[key] === 'object' && page[key] !== null) return false;
    }

    for (const element of page.elements) {
      if (typeof element !== 'object' || element === null) return false;
      if (!SUPPORTED_QUESTION_TYPES.includes(element.type)) return false;
      if (typeof element.name !== 'string') return false;

      // Check for unknown or complex properties in elements
      const allowedElementKeys = ['type', 'name', 'title', 'description', 'isRequired', 'choices', 'label'];
      const elementKeys = Object.keys(element);

      for (const key of elementKeys) {
        if (!allowedElementKeys.includes(key)) return false;

        const value = element[key];
        if (key === 'choices') {
          if (!Array.isArray(value)) return false;
          // v1 strictly supports string array for choices
          if (value.some(c => typeof c !== 'string')) return false;
        } else if (typeof value === 'object' && value !== null) {
          // No complex objects allowed for other fields (locale objects etc)
          return false;
        }
      }
    }
  }

  return true;
}
