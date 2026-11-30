import { useMemo } from "react";
import {
  Flex,
  IconButton,
  Menu,
  Portal,
  TreeView,
  createTreeCollection,
} from "@chakra-ui/react";
import { LuFile, LuFolder, LuPlus } from "react-icons/lu";
import { CATEGORIES, type Project, type TreeNode } from "@/types/domain";

interface Props {
  projects: Project[];
  hasDrafts: boolean;
  onNewProject: () => void;
  onOpenDraft: () => void;
  onOpenProject: (id: string) => void;
}

function AddMenu({
  hasDrafts,
  onNewProject,
  onOpenDraft,
}: Pick<Props, "hasDrafts" | "onNewProject" | "onOpenDraft">) {
  return (
    <Menu.Root
      onSelect={(d) => {
        if (d.value === "new-project") onNewProject();
        if (d.value === "open-draft") onOpenDraft();
      }}
      positioning={{ placement: "bottom-end" }}
    >
      <Menu.Trigger asChild>
        <IconButton aria-label="Add" size="2xs" variant="outline">
          <LuPlus />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="new-project">New Project</Menu.Item>
            <Menu.Item value="open-draft" disabled={!hasDrafts}>
              Open Draft
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

export default function JobTree({
  projects,
  hasDrafts,
  onNewProject,
  onOpenDraft,
  onOpenProject,
}: Props) {
  const collection = useMemo(() => {
    const rootNode: TreeNode = {
      id: "ROOT",
      name: "",
      children: [
        {
          id: "job",
          name: "Job",
          children: CATEGORIES.map((c) => ({
            id: c.value,
            name: c.label,
            children: projects
              .filter((p) => p.category === c.value)
              .map((p) => ({ id: p.id, name: p.workOrderRelease.number })),
          })),
        },
      ],
    };
    return createTreeCollection<TreeNode>({
      nodeToValue: (n) => n.id,
      nodeToString: (n) => n.name,
      rootNode,
    });
  }, [projects]);

  return (
    <TreeView.Root
      collection={collection}
      defaultExpandedValue={["job", ...CATEGORIES.map((c) => c.value)]}
    >
      <TreeView.Tree>
        <TreeView.Node
          indentGuide={<TreeView.BranchIndentGuide />}
          render={({ node, nodeState }) =>
            nodeState.isBranch ? (
              node.id === "job" ? (
                <Flex align="center" gap="2">
                  <TreeView.BranchControl flex="1">
                    <LuFolder />
                    <TreeView.BranchText>{node.name}</TreeView.BranchText>
                  </TreeView.BranchControl>
                  <AddMenu
                    hasDrafts={hasDrafts}
                    onNewProject={onNewProject}
                    onOpenDraft={onOpenDraft}
                  />
                </Flex>
              ) : (
                <TreeView.BranchControl>
                  <LuFolder />
                  <TreeView.BranchText>{node.name}</TreeView.BranchText>
                </TreeView.BranchControl>
              )
            ) : (
              <TreeView.Item
                cursor="pointer"
                onClick={() => onOpenProject(node.id)}
              >
                <LuFile />
                <TreeView.ItemText>{node.name}</TreeView.ItemText>
              </TreeView.Item>
            )
          }
        />
      </TreeView.Tree>
    </TreeView.Root>
  );
}
