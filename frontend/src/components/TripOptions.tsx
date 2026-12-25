import { useSite } from '../site';
import { typeNames, types } from '../util';

export default function TripOptions() {
  const { trips } = useSite();
  return (
    <>
      <option value="">Not decided yet</option>
      {types.map(t => {
        const list = trips.filter(x => x.type === t);
        return list.length > 0 && <optgroup key={t} label={typeNames[t]}>{list.map(x => <option key={x.id}>{x.title}</option>)}</optgroup>;
      })}
    </>
  );
}
