import { useChannels, channelToItem } from '@/data/queries';
import { CatalogScreen } from './CatalogScreen';
import type { Channel } from '@/types/models';

export function LiveTvScreen() {
  const query = useChannels();
  return (
    <CatalogScreen<Channel>
      title="En vivo"
      keyPrefix="LIVE"
      query={query}
      toItem={channelToItem}
      getGenre={(c) => c.groupTitle}
      getTitle={(c) => c.name}
      variant="channel"
    />
  );
}
