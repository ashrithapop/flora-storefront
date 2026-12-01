// The contract for each remote: ./App has a default export that takes no props.

declare module 'flora_home/App' {
  const App: import('react').ComponentType;
  export default App;
}

declare module 'flora_categories/App' {
  const App: import('react').ComponentType;
  export default App;
}

declare module 'flora_profile/App' {
  const App: import('react').ComponentType;
  export default App;
}

declare module 'flora_checkout/App' {
  const App: import('react').ComponentType;
  export default App;
}

declare module 'flora_auth/App' {
  const App: import('react').ComponentType;
  export default App;
}
