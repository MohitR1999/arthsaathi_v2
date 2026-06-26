import { createMockLlmApp } from './app';

const PORT = Number(process.env.PORT ?? 8080);

createMockLlmApp().listen(PORT, () => {
  console.log(`mock-llm listening on :${PORT}`);
});
