import React from 'react';
// import {Provider} from 'react-redux';
// import {store} from './src/redux/store';
import {AuthProvider} from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

const App = () => {
  return (
    // <Provider store={store}>
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
    //  </Provider>
  );
};

export default App;
