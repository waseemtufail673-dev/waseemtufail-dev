
import { useState, useCallback } from 'react';

type HistoryState<T> = {
  history: T[];
  currentIndex: number;
};

export const useHistoryState = <T>(
  initialState: T
): [T, (newState: T) => void, () => void, () => void, boolean, boolean] => {
  const [state, setState] = useState<HistoryState<T>>({
    history: [initialState],
    currentIndex: 0,
  });

  const { history, currentIndex } = state;

  const set = useCallback((newState: T) => {
    // If the current state is the same, do nothing.
    // This prevents adding duplicate states to history on re-renders.
    if (JSON.stringify(history[currentIndex]) === JSON.stringify(newState)) {
        return;
    }

    // When a new state is set after an undo,
    // we should erase the "future" history.
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(newState);

    setState({
      history: newHistory,
      currentIndex: newHistory.length - 1,
    });
  }, [history, currentIndex]);

  const undo = useCallback(() => {
    if (currentIndex > 0) {
      setState((prevState) => ({
        ...prevState,
        currentIndex: prevState.currentIndex - 1,
      }));
    }
  }, [currentIndex]);

  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      setState((prevState) => ({
        ...prevState,
        currentIndex: prevState.currentIndex + 1,
      }));
    }
  }, [currentIndex, history.length]);

  const currentState = history[currentIndex];
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  return [currentState, set, undo, redo, canUndo, canRedo];
};
