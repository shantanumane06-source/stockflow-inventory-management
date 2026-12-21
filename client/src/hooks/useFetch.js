import { useEffect, useState } from 'react';

export default function useFetch(load, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true; // ignore late replies from an older search
    setState((s) => ({ ...s, loading: true, error: '' }));
    load()
      .then((data) => active && setState({ data, loading: false, error: '' }))
      .catch((e) => active && setState({ data: null, loading: false, error: e.message }));
    return () => { active = false; };
  }, [...deps, version]);

  return { ...state, reload: () => setVersion((v) => v + 1) };
}
