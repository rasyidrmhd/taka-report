import { useState } from "react";
import {
  Button,
  CloseButton,
  Dialog,
  Field,
  HStack,
  IconButton,
  Input,
  Portal,
  RadioCard,
  SimpleGrid,
  Stack,
  Steps,
  Textarea,
} from "@chakra-ui/react";
import { useFieldArray, useForm, type FieldErrors } from "react-hook-form";
import { LuPlus, LuTrash2 } from "react-icons/lu";

import {
  STEPS,
  CATEGORIES,
  type CategoryId,
  type ProjectFormValues,
} from "@/types/domain";

export type DialogMode = "create" | "draft" | "view";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: DialogMode;
  initialValues: ProjectFormValues;
  onSave: (values: ProjectFormValues) => void;
  onSaveDraft: (values: ProjectFormValues) => void;
}

const required = (v: string) => v.trim().length > 0 || "This field is required";

const STEP_FIELDS = ["workOrderRelease", "workPlan", "itp"] as const;

function FormField({
  label,
  error,
  readOnly,
  children,
}: {
  label: string;
  error?: string;
  readOnly: boolean;
  children: React.ReactNode;
}) {
  return (
    <Field.Root required invalid={!!error} disabled={readOnly}>
      <Field.Label>
        {label} {!readOnly && <Field.RequiredIndicator />}
      </Field.Label>
      {children}
      <Field.ErrorText>{error}</Field.ErrorText>
    </Field.Root>
  );
}

function ProjectFormBody({
  mode,
  initialValues,
  onSave,
  onSaveDraft,
}: Omit<Props, "open" | "onOpenChange">) {
  const readOnly = mode === "view";
  const [step, setStep] = useState(0);
  const lastStep = STEPS.length - 1;

  const {
    register,
    control,
    watch,
    getValues,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    defaultValues: initialValues,
    mode: "onTouched",
  });

  const category = watch("category");
  const worNumber = watch("workOrderRelease.number");
  const canSaveDraft = (worNumber ?? "").trim().length > 0;

  const planSteps = useFieldArray({ control, name: "workPlan.steps" });
  const itpSteps = useFieldArray({ control, name: "itp.steps" });

  const handleNext = async () => {
    const ok = await trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => Math.min(s + 1, lastStep));
  };

  // On final save, jump to the first step that has errors
  const onInvalid = (errs: FieldErrors<ProjectFormValues>) => {
    if (errs.workOrderRelease) setStep(0);
    else if (errs.workPlan) setStep(1);
    else if (errs.itp) setStep(2);
  };

  const wor = errors.workOrderRelease;
  const wp = errors.workPlan;
  const itp = errors.itp;

  return (
    <>
      <Dialog.Body display="flex" flexDirection="column" gap="6">
        <RadioCard.Root
          value={category}
          disabled={readOnly}
          onValueChange={(e) => {
            if (e.value) setValue("category", e.value as CategoryId);
          }}
        >
          <RadioCard.Label>Job category</RadioCard.Label>
          <SimpleGrid columns={{ base: 2, md: 4 }} gap="3">
            {CATEGORIES.map((c) => (
              <RadioCard.Item key={c.value} value={c.value}>
                <RadioCard.ItemHiddenInput />
                <RadioCard.ItemControl>
                  <RadioCard.ItemText>{c.label}</RadioCard.ItemText>
                  <RadioCard.ItemIndicator />
                </RadioCard.ItemControl>
              </RadioCard.Item>
            ))}
          </SimpleGrid>
        </RadioCard.Root>

        <Steps.Root step={step} count={STEPS.length}>
          <Steps.List>
            {STEPS.map((s, i) => (
              <Steps.Item key={s.key} index={i} title={s.title}>
                <Steps.Indicator />
                <Steps.Title>{s.title}</Steps.Title>
                <Steps.Separator />
              </Steps.Item>
            ))}
          </Steps.List>

          {/* Step 1: Work Order Release */}
          <Steps.Content index={0}>
            <Stack gap="4" mt="4">
              <FormField
                label="Number of WOR"
                readOnly={readOnly}
                error={wor?.number?.message}
              >
                <Input
                  placeholder="e.g. 001 or WOR-A01"
                  {...register("workOrderRelease.number", {
                    validate: required,
                  })}
                />
              </FormField>
              <FormField
                label="Customer"
                readOnly={readOnly}
                error={wor?.customer?.message}
              >
                <Input
                  {...register("workOrderRelease.customer", {
                    validate: required,
                  })}
                />
              </FormField>
              <FormField
                label="Scope of work"
                readOnly={readOnly}
                error={wor?.scopeOfWork?.message}
              >
                <Textarea
                  {...register("workOrderRelease.scopeOfWork", {
                    validate: required,
                  })}
                />
              </FormField>
              <FormField
                label="Release"
                readOnly={readOnly}
                error={wor?.release?.message}
              >
                <Input
                  type="date"
                  {...register("workOrderRelease.release", {
                    required: "This field is required",
                  })}
                />
              </FormField>
              <FormField
                label="Form number"
                readOnly={readOnly}
                error={wor?.formNumber?.message}
              >
                <Input
                  {...register("workOrderRelease.formNumber", {
                    validate: required,
                  })}
                />
              </FormField>
            </Stack>
          </Steps.Content>

          {/* Step 2: Work Plan */}
          <Steps.Content index={1}>
            <Stack gap="4" mt="4">
              <FormField
                label="Title"
                readOnly={readOnly}
                error={wp?.title?.message}
              >
                <Input
                  {...register("workPlan.title", { validate: required })}
                />
              </FormField>
              <FormField
                label="Release"
                readOnly={readOnly}
                error={wp?.release?.message}
              >
                <Input
                  type="date"
                  {...register("workPlan.release", {
                    required: "This field is required",
                  })}
                />
              </FormField>

              {planSteps.fields.map((f, i) => (
                <HStack key={f.id} align="flex-start">
                  <Field.Root
                    invalid={!!wp?.steps?.[i]?.value}
                    disabled={readOnly}
                  >
                    <Input
                      placeholder={`Step ${i + 1}`}
                      {...register(`workPlan.steps.${i}.value`, {
                        validate: required,
                      })}
                    />
                    <Field.ErrorText>
                      {wp?.steps?.[i]?.value?.message}
                    </Field.ErrorText>
                  </Field.Root>
                  {!readOnly && (
                    <IconButton
                      aria-label="Delete step"
                      variant="ghost"
                      colorPalette="red"
                      onClick={() => planSteps.remove(i)}
                    >
                      <LuTrash2 />
                    </IconButton>
                  )}
                </HStack>
              ))}

              {!readOnly && (
                <Button
                  alignSelf="flex-start"
                  variant="outline"
                  size="sm"
                  onClick={() => planSteps.append({ value: "" })}
                >
                  <LuPlus /> Add step
                </Button>
              )}
            </Stack>
          </Steps.Content>

          {/* Step 3: ITP */}
          <Steps.Content index={2}>
            <Stack gap="4" mt="4">
              <FormField
                label="Title"
                readOnly={readOnly}
                error={itp?.title?.message}
              >
                <Input {...register("itp.title", { validate: required })} />
              </FormField>

              {itpSteps.fields.map((f, i) => (
                <HStack
                  key={f.id}
                  align="flex-start"
                  borderWidth="1px"
                  rounded="md"
                  p="3"
                >
                  <Stack flex="1" gap="3">
                    <Field.Root
                      invalid={!!itp?.steps?.[i]?.step}
                      disabled={readOnly}
                    >
                      <Input
                        placeholder={`Step ${i + 1}`}
                        {...register(`itp.steps.${i}.step`, {
                          validate: required,
                        })}
                      />
                      <Field.ErrorText>
                        {itp?.steps?.[i]?.step?.message}
                      </Field.ErrorText>
                    </Field.Root>
                    <Field.Root
                      invalid={!!itp?.steps?.[i]?.description}
                      disabled={readOnly}
                    >
                      <Textarea
                        placeholder="Description"
                        {...register(`itp.steps.${i}.description`, {
                          validate: required,
                        })}
                      />
                      <Field.ErrorText>
                        {itp?.steps?.[i]?.description?.message}
                      </Field.ErrorText>
                    </Field.Root>
                  </Stack>
                  {!readOnly && (
                    <IconButton
                      aria-label="Delete step"
                      variant="ghost"
                      colorPalette="red"
                      onClick={() => itpSteps.remove(i)}
                    >
                      <LuTrash2 />
                    </IconButton>
                  )}
                </HStack>
              ))}

              {!readOnly && (
                <Button
                  alignSelf="flex-start"
                  variant="outline"
                  size="sm"
                  onClick={() => itpSteps.append({ step: "", description: "" })}
                >
                  <LuPlus /> Add step
                </Button>
              )}

              <FormField
                label="Release"
                readOnly={readOnly}
                error={itp?.release?.message}
              >
                <Input
                  type="date"
                  {...register("itp.release", {
                    required: "This field is required",
                  })}
                />
              </FormField>
            </Stack>
          </Steps.Content>
        </Steps.Root>
      </Dialog.Body>

      <Dialog.Footer justifyContent="space-between">
        <HStack>
          <Button
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
          >
            Prev
          </Button>
          <Button
            variant="outline"
            onClick={readOnly ? () => setStep((s) => s + 1) : handleNext}
            disabled={step === lastStep}
          >
            Next
          </Button>
        </HStack>

        {readOnly ? (
          <Dialog.ActionTrigger asChild>
            <Button variant="outline">Close</Button>
          </Dialog.ActionTrigger>
        ) : (
          <HStack>
            <Dialog.ActionTrigger asChild>
              <Button variant="ghost">Cancel</Button>
            </Dialog.ActionTrigger>
            <Button
              variant="outline"
              disabled={!canSaveDraft}
              onClick={() => onSaveDraft(getValues())}
            >
              Save as Draft
            </Button>
            <Button
              colorPalette="blue"
              onClick={handleSubmit(onSave, onInvalid)}
            >
              Save
            </Button>
          </HStack>
        )}
      </Dialog.Footer>
    </>
  );
}

export default function NewProjectDialog({
  open,
  onOpenChange,
  ...rest
}: Props) {
  return (
    <Dialog.Root
      size="lg"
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
              <Dialog.Title>
                {rest.mode === "view" ? "Project Details" : "New Project"}
              </Dialog.Title>
            </Dialog.Header>

            {/* Mounted only while open, so the form state resets on every open */}
            <ProjectFormBody {...rest} />

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
