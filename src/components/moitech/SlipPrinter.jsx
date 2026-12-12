import { useCallback, useEffect, useState } from 'react';
import { Box, Button, Card, FormControlLabel, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { useTx } from '../../language/site';
import { printSlip, readSlipSettings, saveSlipSettings } from './receiptSlip';
import { printBrand } from '../../api/moiPlus';

/** Slip printer settings (kept on this device) and a print function with the words in the user's language. */
export const useSlipPrinter = (fn) => {
  const tx = useTx();
  const [settings, setState] = useState(readSlipSettings);
  // Premium accounts print their own name at the foot of the slip.
  const [brand, setBrand] = useState(null);
  useEffect(() => { printBrand().then(setBrand).catch(() => {}); }, []);
  const setSettings = useCallback((patch) => {
    setState((s) => {
      const next = { ...s, ...patch };
      saveSlipSettings(next);
      return next;
    });
  }, []);
  const print = useCallback(
    (entry) =>
      printSlip(entry, fn, {
        width: settings.width,
        brand,
        labels: {
          title: tx('Moi receipt'),
          old: tx('Old'),
          new: tx('New'),
          total: tx('Total'),
          paid: tx('Paid by'),
          cash: tx('Cash'),
          online: tx('Online'),
          thanks: tx('Thank you for your blessings'),
        },
      }),
    [fn, settings.width, tx, brand]
  );
  return { settings, setSettings, print };
};

/** Side card on the receipt screen: print a slip after each save, roll width, test print. */
export const SlipPrinterCard = ({ settings, setSettings, onTest }) => {
  const tx = useTx();
  return (
    <Card sx={{ p: 2 }}>
      <FormControlLabel
        control={<Switch checked={!!settings.auto} onChange={(e) => setSettings({ auto: e.target.checked })} />}
        label={
          <Box>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <PrintOutlinedIcon fontSize="small" color="primary" />
              <Typography fontWeight={600}>{tx('Print a slip after each save')}</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {tx('For a small receipt printer at the counter. Choose the printer once in the print window.')}
            </Typography>
          </Box>
        }
        sx={{ alignItems: 'flex-start', m: 0, gap: 1 }}
      />
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 1.5, pl: 6 }}>
        <ToggleButtonGroup size="small" exclusive value={settings.width} onChange={(_, v) => v && setSettings({ width: v })} aria-label={tx('Paper width')}>
          <ToggleButton value={58}>58 mm</ToggleButton>
          <ToggleButton value={80}>80 mm</ToggleButton>
        </ToggleButtonGroup>
        <Button size="small" onClick={onTest}>
          {tx('Test print')}
        </Button>
      </Stack>
    </Card>
  );
};
