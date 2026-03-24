import React, { createContext, useContext } from 'react';
import { useLiveData } from './Refresh';

const LiveDataContext = createContext();

export const LiveDataProvider = ({ fetchFunction, children }) => {
  const liveData = useLiveData(fetchFunction);

  return (
    <LiveDataContext.Provider value={liveData}>
      {children}
    </LiveDataContext.Provider>
  );
};

export const useLiveDataContext = () => useContext(LiveDataContext);
