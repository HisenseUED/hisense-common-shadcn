import { Field as BaseField } from "@base-ui/react/field"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { zhCN } from "date-fns/locale"
import { CalendarDays, Eye, EyeOff, LoaderCircle, Upload, X } from "lucide-react"
import { useId, useRef, useState, type ReactNode } from "react"
import type { DateRange } from "react-day-picker"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod/v4"
import { IconButton } from "@/components/icon-button"
import { PageHeader } from "@/components/layout/PageHeader"
import { RequiredMark } from "@/components/layout/RequiredMark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { countries, formats, frameworks, genders, interests, meetingTimes, palettes } from "./basic-form-data"

const maxTags = 8
const maxAvatarSize = 5 * 1024 * 1024
const schema = z.object({
  name: z.string().trim().min(1, "请输入姓名"),
  email: z.string().trim().pipe(z.email("请输入有效的邮箱地址")),
  password: z.string().min(8, "密码至少需要 8 位"),
  age: z.string().refine((value) => {
    const age = Number(value)
    return Number.isInteger(age) && age >= 18 && age <= 100
  }, "请输入 18 至 100 之间的整数"),
  phone: z.string().trim().regex(/^\d{11}$/, "请输入 11 位手机号"),
  website: z.string().trim().refine((value) => !value || z.url().safeParse(value).success, "请输入有效的网址"),
  bio: z.string().trim().min(1, "请输入个人简介").max(500, "个人简介最多 500 字"),
  country: z.string().min(1, "请选择国家 / 地区"),
  framework: z.string().min(1, "请选择技术框架"),
  interests: z.array(z.string()).min(1, "请至少选择一项兴趣方向"),
  gender: z.string().min(1, "请选择性别"),
  subscribe: z.boolean(),
  formats: z.array(z.string()),
  terms: z.boolean().refine(Boolean, "请阅读并同意服务条款"),
  rating: z.number().int().min(0).max(10),
  birthday: z.date().nullable(),
  meeting: z.string(),
  range: z.object({ from: z.date(), to: z.date().optional() }).nullable(),
  code: z.string().regex(/^\d{6}$/, "请输入 6 位数字验证码"),
  palette: z.string(),
  tags: z.array(z.string()).min(1, "请至少添加一个标签").max(maxTags, "最多添加 8 个标签"),
  avatar: z.object({ name: z.string(), size: z.number(), type: z.string() })
    .refine((file) => file.type.startsWith("image/"), "请选择图片文件")
    .refine((file) => file.size <= maxAvatarSize, "图片大小不能超过 5 MB")
    .nullable(),
})

type Values = z.infer<typeof schema>
const defaults: Values = {
  name: "", email: "", password: "", age: "", phone: "", website: "", bio: "",
  country: "", framework: "", interests: [], gender: "", subscribe: false,
  formats: [], terms: false, rating: 5, birthday: null, meeting: "", range: null,
  code: "", palette: "", tags: [], avatar: null,
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="grid gap-4 py-8 first:pt-0">
      <div className="space-y-1">
        <h2 id={id} className="font-medium">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  )
}

function dateText(date: Date) {
  return format(date, "yyyy 年 M 月 d 日", { locale: zhCN })
}

function rangeText(range: DateRange | null) {
  if (!range?.from) return "选择日期范围"
  const start = format(range.from, "yyyy/M/d", { locale: zhCN })
  const end = range.to ? format(range.to, "yyyy/M/d", { locale: zhCN }) : "请选择结束日期"
  return `${start} — ${end}`
}

export default function BasicFormPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [tag, setTag] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)
  const { control, register, reset, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  })
  const bio = useWatch({ control, name: "bio" })

  function revealField(target: HTMLElement) {
    // The sticky header can wrap on narrow screens.
    requestAnimationFrame(() => {
      if (!target.isConnected) return
      const header = document.querySelector("header")
      if (header && target.getBoundingClientRect().top < header.getBoundingClientRect().bottom) {
        target.scrollIntoView({ block: "center" })
      }
    })
  }

  function attributes(name: keyof Values, description?: string) {
    const describedBy = [description, errors[name] && `${name}-error`].filter(Boolean).join(" ")
    return { id: name, "aria-invalid": !!errors[name], "aria-describedby": describedBy || undefined }
  }

  function error(name: keyof Values) {
    return <FieldError id={`${name}-error`}>{errors[name]?.message}</FieldError>
  }

  function selectAvatar(file?: File) {
    if (!file) return
    const { name, size, type } = file
    setValue("avatar", { name, size, type }, { shouldValidate: true })
  }

  function resetForm() {
    reset()
    setTag("")
    setShowPassword(false)
  }

  async function submit() {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 700))
    toast.success("表单已提交", { description: "本次提交用于演示。" })
    navigate("/result/success")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="基础表单"
        description="覆盖常用录入控件的示例表单。带 * 的为必填项，提交使用模拟数据。"
        actions={
          <>
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={resetForm}>重置</Button>
            <Button type="submit" form="basic-form" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
              {isSubmitting ? "提交中…" : "提交表单"}
            </Button>
          </>
        }
      />
      <form id="basic-form" noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(submit)} onFocusCapture={(event) => revealField(event.target)} className="divide-y [&_[data-slot=field-description]]:text-xs">
        <Section title="文本输入" description="填写个人资料和联系方式。">
          <Field>
            <Label htmlFor="name"><span>姓名<RequiredMark /></span></Label>
            <Input {...register("name")} {...attributes("name")} required autoComplete="name" placeholder="例如，王晓明" />
            {error("name")}
          </Field>
          <Field>
            <Label htmlFor="email"><span>邮箱<RequiredMark /></span></Label>
            <Input {...register("email")} {...attributes("email")} required type="email" autoComplete="email" />
            {error("email")}
          </Field>
          <Field>
            <Label htmlFor="password"><span>密码<RequiredMark /></span></Label>
            <InputGroup>
              <InputGroupInput {...register("password")} {...attributes("password")} required type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="至少 8 位" />
              <InputGroupAddon align="inline-end">
                <IconButton type="button" variant="ghost" size="icon-xs" label={showPassword ? "隐藏密码" : "显示密码"} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </IconButton>
              </InputGroupAddon>
            </InputGroup>
            {error("password")}
          </Field>
          <Field>
            <Label htmlFor="age"><span>年龄<RequiredMark /></span></Label>
            <Input {...register("age")} {...attributes("age")} required type="number" min={18} max={100} placeholder="18–100" />
            {error("age")}
          </Field>
          <Field>
            <Label htmlFor="phone"><span>手机号<RequiredMark /></span></Label>
            <Input {...register("phone")} {...attributes("phone")} required type="tel" inputMode="numeric" autoComplete="tel" placeholder="11 位手机号" />
            {error("phone")}
          </Field>
          <Field>
            <Label htmlFor="website">个人网站</Label>
            <Input {...register("website")} {...attributes("website")} type="url" autoComplete="url" placeholder="https://example.com" />
            {error("website")}
          </Field>
          <Field className="col-span-full">
            <Label htmlFor="bio"><span>个人简介<RequiredMark /></span></Label>
            <Textarea {...register("bio")} {...attributes("bio", "bio-count")} required rows={4} maxLength={500} />
            <FieldDescription id="bio-count" className="text-right tabular-nums">已输入 {bio.length} / 500</FieldDescription>
            {error("bio")}
          </Field>
        </Section>

        <Section title="下拉与搜索" description="选择所在地区和常用技术框架。">
          <Field>
            <Label htmlFor="country"><span>国家 / 地区<RequiredMark /></span></Label>
            <Controller control={control} name="country" render={({ field }) => (
              <Select items={countries.map((value) => ({ label: value, value }))} value={field.value || null} onValueChange={(value) => field.onChange(value ?? "")}>
                <SelectTrigger {...attributes("country")} ref={field.ref} onBlur={field.onBlur} aria-required="true" className="w-full">
                  <SelectValue placeholder="选择国家 / 地区" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => <SelectItem key={country} value={country}>{country}</SelectItem>)}
                </SelectContent>
              </Select>
            )} />
            {error("country")}
          </Field>
          <Field>
            <Label htmlFor="framework"><span>技术框架<RequiredMark /></span></Label>
            <Controller control={control} name="framework" render={({ field }) => (
              <Combobox items={frameworks} value={field.value || null} onValueChange={(value) => field.onChange(value ?? "")}>
                <ComboboxInput {...attributes("framework", "framework-help")} ref={field.ref} onBlur={field.onBlur} aria-required="true" placeholder="选择技术框架" showTrigger={false} />
                <ComboboxContent>
                  <ComboboxEmpty>没有匹配的框架</ComboboxEmpty>
                  <ComboboxList>
                    {(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            )} />
            <FieldDescription id="framework-help">可输入关键字搜索</FieldDescription>
            {error("framework")}
          </Field>
        </Section>

        <Section title="多选与单选" description="兴趣方向可多选，性别选一项。">
          <FieldSet className="col-span-full">
            <FieldLegend variant="label">兴趣方向<RequiredMark /><span className="sr-only">（必填）</span></FieldLegend>
            <Controller control={control} name="interests" render={({ field }) => (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                {interests.map((item, index) => (
                  <div key={item} className="flex items-center gap-2">
                    <Checkbox
                      {...attributes("interests")}
                      id={`interest-${index}`}
                      ref={index === 0 ? field.ref : undefined}
                      className="shadow-none"
                      checked={field.value.includes(item)}
                      onBlur={field.onBlur}
                      onCheckedChange={(checked) => field.onChange(checked ? [...field.value, item] : field.value.filter((value) => value !== item))}
                    />
                    <Label htmlFor={`interest-${index}`}>{item}</Label>
                  </div>
                ))}
              </div>
            )} />
            {error("interests")}
          </FieldSet>
          <FieldSet className="col-span-full">
            <FieldLegend variant="label" id="gender-label">性别<RequiredMark /><span className="sr-only">（必填）</span></FieldLegend>
            <Controller control={control} name="gender" render={({ field }) => (
              <RadioGroup {...attributes("gender")} aria-labelledby="gender-label" aria-required="true" value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} className="flex flex-wrap gap-4">
                {genders.map((item, index) => (
                  <div key={item} className="flex items-center gap-2">
                    <RadioGroupItem id={`gender-${index}`} value={item} ref={index === 0 ? field.ref : undefined} />
                    <Label htmlFor={`gender-${index}`}>{item}</Label>
                  </div>
                ))}
              </RadioGroup>
            )} />
            {error("gender")}
          </FieldSet>
        </Section>

        <Section title="开关与切换" description="设置通知和文本格式，确认服务条款。">
          <Field>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="subscribe">订阅产品动态</Label>
              <Controller control={control} name="subscribe" render={({ field }) => (
                <Switch id="subscribe" ref={field.ref} checked={field.value} onCheckedChange={field.onChange} onBlur={field.onBlur} aria-describedby="subscribe-help" />
              )} />
            </div>
            <FieldDescription id="subscribe-help">接收新功能与版本更新通知</FieldDescription>
          </Field>
          <FieldSet>
            <FieldLegend variant="label" id="formats-label">文本格式</FieldLegend>
            <Controller control={control} name="formats" render={({ field }) => (
              <ToggleGroup multiple variant="outline" spacing={0} aria-labelledby="formats-label" value={field.value} onValueChange={field.onChange} onBlur={field.onBlur}>
                {formats.map(({ label, icon: Icon }, index) => (
                  <ToggleGroupItem key={label} value={label} aria-label={label} ref={index === 0 ? field.ref : undefined}
                    render={<IconButton type="button" label={label} variant="outline" />}>
                    <Icon aria-hidden="true" />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )} />
          </FieldSet>
          <Field className="col-span-full">
            <div className="flex items-center gap-2">
              <Controller control={control} name="terms" render={({ field }) => (
                <Checkbox {...attributes("terms")} ref={field.ref} className="shadow-none" aria-required="true" checked={field.value} onCheckedChange={field.onChange} onBlur={field.onBlur} />
              )} />
              <Label htmlFor="terms"><span>我已阅读并同意服务条款<RequiredMark /></span></Label>
            </div>
            {error("terms")}
          </Field>
        </Section>

        <Section title="评分" description="按使用体验打分">
          <Controller control={control} name="rating" render={({ field }) => (
            <BaseField.Root className="space-y-3 sm:col-span-2">
              <div className="flex items-center justify-between">
                <BaseField.Label render={<Label />}>总体评分</BaseField.Label>
                <output className="tabular-nums">{field.value}</output>
              </div>
              <Slider
                ref={(root) => field.ref(root?.querySelector("input"))}
                value={[field.value]}
                onValueChange={(value) => field.onChange(typeof value === "number" ? value : value[0])}
                onBlur={field.onBlur}
                min={0} max={10} step={1}
              />
              <div className="flex justify-between text-xs text-muted-foreground"><span>0</span><span>10</span></div>
            </BaseField.Root>
          )} />
        </Section>

        <Section title="日期与时间" description="选择出生日期、会议时间和日期范围。">
          <Field>
            <Label htmlFor="birthday">出生日期</Label>
            <Controller control={control} name="birthday" render={({ field }) => (
              <Popover>
                <PopoverTrigger render={<Button id="birthday" type="button" variant="outline" className="w-full justify-start font-normal" ref={field.ref} onBlur={field.onBlur} />}>
                  <CalendarDays aria-hidden="true" />
                  <span className={field.value ? undefined : "text-muted-foreground"}>{field.value ? dateText(field.value) : "选择出生日期"}</span>
                </PopoverTrigger>
                <PopoverContent align="start">
                  <Calendar mode="single" locale={zhCN} captionLayout="dropdown" startMonth={new Date(1900, 0)} endMonth={new Date()} disabled={{ after: new Date() }}
                    defaultMonth={field.value ?? undefined} selected={field.value ?? undefined} onSelect={(value) => field.onChange(value ?? null)} />
                </PopoverContent>
              </Popover>
            )} />
          </Field>
          <Field>
            <Label htmlFor="meeting">会议时间</Label>
            <Controller control={control} name="meeting" render={({ field }) => (
              <Select items={meetingTimes.map((value) => ({ label: value, value }))} value={field.value || null} onValueChange={(value) => field.onChange(value ?? "")}>
                <SelectTrigger id="meeting" ref={field.ref} onBlur={field.onBlur} className="w-full">
                  <SelectValue placeholder="选择会议时间" />
                </SelectTrigger>
                <SelectContent>
                  {meetingTimes.map((time) => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                </SelectContent>
              </Select>
            )} />
          </Field>
          <Field>
            <Label htmlFor="range">日期范围</Label>
            <Controller control={control} name="range" render={({ field }) => (
              <Popover>
                <PopoverTrigger render={<Button id="range" type="button" variant="outline" className="w-full justify-start font-normal" ref={field.ref} onBlur={field.onBlur} />}>
                  <CalendarDays aria-hidden="true" />
                  <span className={field.value ? undefined : "text-muted-foreground"}>{rangeText(field.value)}</span>
                </PopoverTrigger>
                <PopoverContent align="start">
                  <Calendar mode="range" locale={zhCN} defaultMonth={field.value?.from} selected={field.value ?? undefined} onSelect={(value) => field.onChange(value?.from ? value : null)} />
                </PopoverContent>
              </Popover>
            )} />
          </Field>
        </Section>

        <Section title="特殊输入" description="填写验证码，选择配色并添加标签。">
          <Field>
            <Label htmlFor="code"><span>验证码<RequiredMark /></span></Label>
            <Input {...register("code")} {...attributes("code", "code-help")} required inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="tabular-nums" />
            <FieldDescription id="code-help">请输入短信中的 6 位验证码</FieldDescription>
            {error("code")}
          </Field>
          <FieldSet>
            <FieldLegend variant="label" id="palette-label">偏好配色</FieldLegend>
            <Controller control={control} name="palette" render={({ field }) => (
              <RadioGroup aria-labelledby="palette-label" value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} className="flex flex-wrap gap-x-5 gap-y-3">
                {palettes.map(({ label, color }, index) => (
                  <div key={label} className="flex items-center gap-2">
                    <RadioGroupItem id={`palette-${index}`} value={label} ref={index === 0 ? field.ref : undefined} />
                    <Label htmlFor={`palette-${index}`} className="whitespace-nowrap">
                      <span aria-hidden="true" className={`size-4 rounded-sm ${color}`} />
                      {label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )} />
          </FieldSet>
          <Field className="min-w-0 sm:col-span-2">
            <Label htmlFor="tags"><span>标签<RequiredMark /></span></Label>
            <Controller control={control} name="tags" render={({ field }) => {
              const value = tag.trim()
              const full = field.value.length >= maxTags
              const duplicate = field.value.includes(value)
              function addTag() {
                if (!value || duplicate || full) return
                field.onChange([...field.value, value])
                setTag("")
              }
              return (
                <>
                  <div className="flex gap-2">
                    <Input {...attributes("tags", "tags-help")} ref={field.ref} onBlur={field.onBlur} aria-required="true" placeholder="输入标签后按回车添加" value={tag} onChange={(event) => setTag(event.target.value)}
                      readOnly={full} onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                          event.preventDefault()
                          addTag()
                        }
                      }} />
                    <Button type="button" variant="outline" disabled={!value || duplicate || full} onClick={addTag}>添加</Button>
                  </div>
                  <FieldDescription id="tags-help">{duplicate ? "该标签已添加" : `最多添加 ${maxTags} 个标签`}</FieldDescription>
                  <div className="flex flex-wrap gap-2">
                    {field.value.map((item) => (
                      <div key={item} className="flex min-w-0 max-w-full items-center gap-1">
                        <Badge variant="secondary" className="min-w-0 shrink">
                          <span className="truncate">{item}</span>
                        </Badge>
                        <IconButton label={`删除标签 ${item}`} type="button" size="icon-xs" variant="ghost"
                          onClick={() => field.onChange(field.value.filter((value) => value !== item))}>
                          <X aria-hidden="true" />
                        </IconButton>
                      </div>
                    ))}
                  </div>
                </>
              )
            }} />
            {error("tags")}
          </Field>
        </Section>

        <Section title="文件上传" description="仅在本地读取图片名称和大小。">
          <Field className="col-span-full">
            <Label htmlFor="avatar">头像</Label>
            <input ref={fileInput} type="file" accept="image/*" hidden onChange={(event) => {
              selectAvatar(event.target.files?.[0])
              event.target.value = ""
            }} />
            <Controller control={control} name="avatar" render={({ field }) => (
              <>
                <Empty
                  className="border border-dashed"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault()
                    selectAvatar(event.dataTransfer.files[0])
                  }}
                >
                  <EmptyHeader>
                    <EmptyMedia variant="icon"><Upload aria-hidden="true" /></EmptyMedia>
                    <EmptyTitle>拖入图片，或点击选择</EmptyTitle>
                    <EmptyDescription className="text-xs">支持常见图片格式，最大 5 MB</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button {...attributes("avatar")} ref={field.ref} type="button" variant="outline" onClick={() => fileInput.current?.click()}>选择图片</Button>
                  </EmptyContent>
                </Empty>
                {field.value && (
                  <div className="flex items-center gap-3">
                    <span className="min-w-0 flex-1 wrap-anywhere">{field.value.name}</span>
                    <span className="shrink-0 tabular-nums">{(field.value.size / 1024).toFixed(1)} KB</span>
                    <Button type="button" variant="outline" onClick={() => setValue("avatar", null, { shouldValidate: true })}>移除</Button>
                  </div>
                )}
              </>
            )} />
            {error("avatar")}
          </Field>
        </Section>
      </form>
    </div>
  )
}
