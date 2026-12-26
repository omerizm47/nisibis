import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { CITIES, CITY_IDS } from '@/data/cities';
import { useCity, useContent } from '@/hooks';
import { makeStyles } from '@/theme';
import type { CityId } from '@/types';
import { westToEast, westToEastStyle } from '@/utils/a11y';
import { hapticSelection } from '@/utils/haptics';
import { Txt } from './Txt';

/** Şehirler coğrafyadaki yerleriyle durur: batıda Mardin, doğuda Nusaybin. */
const WEST_TO_EAST = [...CITY_IDS].sort((a, b) => CITIES[a].region.longitude - CITIES[b].region.longitude);

/** İki şehrin adı; bulunduğun kalın çizgilidir, ötekine dokununca oraya geçilir. */
export function CitySwitch({ onTravel }: { onTravel?: (to: CityId) => void }) {
  const { t } = useTranslation();
  const s = useStyles();
  const { cityId, setCity } = useCity();
  const { cityName } = useContent();
  const travel = (id: CityId) => {
    if (id !== cityId) {
      hapticSelection();
      setCity(id);
    }
    onTravel?.(id);
  };
  return (
    <View {...westToEast} style={[s.row, westToEastStyle]} accessibilityRole="tablist">
      {WEST_TO_EAST.map((id) => {
        const on = id === cityId;
        return (
          <Pressable
            key={id}
            onPress={() => travel(id)}
            hitSlop={{ left: 9, right: 9 }}
            accessibilityRole="tab"
            aria-selected={on}
            accessibilityLabel={on ? cityName(id) : t('city.switchTo', { city: cityName(id) })}
            style={[s.city, on && s.on]}
          >
            <Txt v="heading" c={on ? 'ink' : 'ink3'} maxFontSizeMultiplier={1.2}>{cityName(id)}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', gap: 20 },
  city: { justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: 'transparent' },
  on: { borderBottomColor: c.ink },
}));
