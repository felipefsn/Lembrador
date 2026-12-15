import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PracticeScreen } from './PracticeScreen';
import { StoredText } from '../core/store';

const text: StoredText = {
  id: '1', title: 'Poem', body: 'Roses are red', lettersShown: 100, wordsShown: 100, updatedAt: 0,
};

describe('PracticeScreen', () => {
  it('shows the full text initially', async () => {
    const { getByTestId } = await render(<PracticeScreen text={text} onSaveSliders={jest.fn()} onBack={jest.fn()} />);
    expect(getByTestId('body')).toHaveTextContent(/Roses/);
  });
  it('starts from the saved slider positions', async () => {
    const { getByTestId, getByText } = await render(
      <PracticeScreen text={{ ...text, lettersShown: 0, wordsShown: 100 }} onSaveSliders={jest.fn()} onBack={jest.fn()} />,
    );
    expect(getByTestId('body')).not.toHaveTextContent(/Roses/);
    expect(getByText('Letters shown: 0%')).toBeTruthy();
  });
  it('hides words and saves when the words slider moves', async () => {
    const save = jest.fn();
    const { getByTestId } = await render(<PracticeScreen text={text} onSaveSliders={save} onBack={jest.fn()} />);
    await fireEvent(getByTestId('words-slider'), 'valueChange', 0);
    expect(save).toHaveBeenLastCalledWith(100, 0);
    expect(getByTestId('body')).not.toHaveTextContent(/Roses/);
  });
  it('saves letters slider changes', async () => {
    const save = jest.fn();
    const { getByTestId } = await render(<PracticeScreen text={text} onSaveSliders={save} onBack={jest.fn()} />);
    await fireEvent(getByTestId('letters-slider'), 'valueChange', 40);
    expect(save).toHaveBeenLastCalledWith(40, 100);
  });
  it('peeks a hidden word on tap', async () => {
    const { getByTestId, queryByTestId } = await render(
      <PracticeScreen text={{ ...text, wordsShown: 0 }} onSaveSliders={jest.fn()} onBack={jest.fn()} />,
    );
    const first = getByTestId('token-0');
    expect(first.props.children).toBe('_____');
    await fireEvent.press(first);
    expect(queryByTestId('token-0')!.props.children).toBe('Roses');
  });
  it('does not reshuffle when a slider moves', async () => {
    const { getByTestId } = await render(<PracticeScreen text={text} onSaveSliders={jest.fn()} onBack={jest.fn()} />);
    await fireEvent(getByTestId('letters-slider'), 'valueChange', 50);
    const a = getByTestId('body').props.children.map((c: any) => c.props.children).join('');
    await fireEvent(getByTestId('letters-slider'), 'valueChange', 60);
    await fireEvent(getByTestId('letters-slider'), 'valueChange', 50);
    const b = getByTestId('body').props.children.map((c: any) => c.props.children).join('');
    expect(a).toBe(b);
  });
  it('reshuffle button re-renders without changing slider values', async () => {
    const save = jest.fn();
    const { getByText } = await render(<PracticeScreen text={text} onSaveSliders={save} onBack={jest.fn()} />);
    await fireEvent.press(getByText('Reshuffle'));
    expect(save).not.toHaveBeenCalled();
  });
  it('calls onBack', async () => {
    const back = jest.fn();
    const { getByText } = await render(<PracticeScreen text={text} onSaveSliders={jest.fn()} onBack={back} />);
    await fireEvent.press(getByText('‹ Back'));
    expect(back).toHaveBeenCalled();
  });
});

describe('PracticeScreen theming', () => {
  it('uses the dark theme colors for the page', async () => {
    const { ThemeProvider } = require('../ThemeContext');
    const { themes } = require('../theme');
    const { getByTestId } = await render(
      <ThemeProvider value={themes.dark}>
        <PracticeScreen text={text} onSaveSliders={jest.fn()} onBack={jest.fn()} />
      </ThemeProvider>,
    );
    expect(getByTestId('body')).toHaveStyle({ color: themes.dark.text });
  });
});
