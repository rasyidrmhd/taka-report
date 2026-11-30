import {
  Button,
  CloseButton,
  Dialog,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import type { Draft } from "@/types/domain";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  drafts: Draft[];
  onSelect: (draft: Draft) => void;
}

export default function DraftListDialog({
  open,
  onOpenChange,
  drafts,
  onSelect,
}: Props) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => onOpenChange(e.open)}
      scrollBehavior="inside"
      lazyMount
      unmountOnExit
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Open Draft</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              {drafts.length === 0 ? (
                <Text color="fg.muted">No drafts yet.</Text>
              ) : (
                <Stack gap="2">
                  {drafts.map((d) => (
                    <Button
                      key={d.id}
                      variant="outline"
                      justifyContent="flex-start"
                      onClick={() => onSelect(d)}
                    >
                      {d.form.workOrderRelease.number || "(no WOR number)"}
                    </Button>
                  ))}
                </Stack>
              )}
            </Dialog.Body>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
