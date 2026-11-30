import { useState } from "react";
import { Box, Center, Heading } from "@chakra-ui/react";

import JobTree from "./components/job-tree";
import NewProjectDialog, {
  type DialogMode,
} from "./components/new-project-dialog";
import DraftListDialog from "./components/draft-list-dialog";
import { useLocalStorage } from "./hooks/use-local-storage";
import {
  emptyForm,
  normalizeForm,
  type Draft,
  type Project,
  type ProjectFormValues,
} from "./types/domain";

interface DialogState {
  open: boolean;
  mode: DialogMode;
  values: ProjectFormValues;
  draftId?: string;
}

function App() {
  const [projects, setProjects] = useLocalStorage<Project[]>("projects", []);
  const [drafts, setDrafts] = useLocalStorage<Draft[]>("drafts", []);
  const [draftListOpen, setDraftListOpen] = useState(false);
  const [dlg, setDlg] = useState<DialogState>({
    open: false,
    mode: "create",
    values: emptyForm(),
  });

  const closeDialog = () => setDlg((d) => ({ ...d, open: false }));

  const openNew = () =>
    setDlg({ open: true, mode: "create", values: emptyForm() });

  const openDraft = (draft: Draft) => {
    setDraftListOpen(false);
    setDlg({
      open: true,
      mode: "draft",
      values: normalizeForm(draft.form),
      draftId: draft.id,
    });
  };

  const openProject = (id: string) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    setDlg({ open: true, mode: "view", values: normalizeForm(p) });
  };

  const handleSave = (values: ProjectFormValues) => {
    setProjects((prev) => [
      ...prev,
      {
        ...values,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      },
    ]);
    // a saved draft is no longer a draft
    if (dlg.draftId)
      setDrafts((prev) => prev.filter((d) => d.id !== dlg.draftId));
    closeDialog();
  };

  const handleSaveDraft = (values: ProjectFormValues) => {
    const now = new Date().toISOString();
    setDrafts((prev) =>
      dlg.draftId
        ? prev.map((d) =>
            d.id === dlg.draftId ? { ...d, form: values, updatedAt: now } : d,
          )
        : [{ id: crypto.randomUUID(), form: values, updatedAt: now }, ...prev],
    );
    closeDialog();
  };

  return (
    <Center h={"100vh"} flexDir="column" gap={"20px"}>
      <Heading size="5xl" textAlign="center">
        Taka Precision Manufacturing Indonesia
      </Heading>
      <Box borderWidth="1px" rounded="lg" p="4" h="80vh" w="80vw">
        <JobTree
          projects={projects}
          hasDrafts={drafts.length > 0}
          onNewProject={openNew}
          onOpenDraft={() => setDraftListOpen(true)}
          onOpenProject={openProject}
        />
      </Box>

      <NewProjectDialog
        open={dlg.open}
        onOpenChange={(open) => setDlg((d) => ({ ...d, open }))}
        mode={dlg.mode}
        initialValues={dlg.values}
        onSave={handleSave}
        onSaveDraft={handleSaveDraft}
      />

      <DraftListDialog
        open={draftListOpen}
        onOpenChange={setDraftListOpen}
        drafts={drafts}
        onSelect={openDraft}
      />
    </Center>
  );
}

export default App;
