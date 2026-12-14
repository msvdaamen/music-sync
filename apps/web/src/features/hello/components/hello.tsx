import { useHello } from '../api/get-hello';

export function Hello(props: { name: string }) {
  const hello = useHello(() => props.name);
  return <p>{hello.data.message}</p>;
}
