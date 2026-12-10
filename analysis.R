# Q370 final project analysis: real vs AI images x viewing time (3 s / unlimited)
# Run from inside the q370_experiment folder.

.libPaths(c("/workspace/rlib", .libPaths()))  # only needed on this computer, delete if ez/ggplot2 are installed normally
library(ez); library(ggplot2)

# read every participant CSV in the data folder and combine them
files <- list.files("data", pattern="\\.csv$", full.names=TRUE)
print(files)
if (length(files) == 0) {
  stop("No participant CSV files in the data/ folder yet. Put the downloaded q370_<subject>.csv files there first.")
}
alldata <- do.call(rbind, lapply(files, read.csv))

alldata$subject <- factor(alldata$subject)
alldata$imageType <- factor(alldata$imageType)
alldata$viewingTime <- factor(alldata$viewingTime)

cat("\nNumber of subjects:", length(levels(alldata$subject)), "\n")
cat("Number of trials:", nrow(alldata), "\n")

# ---- accuracy ----
m1 <- ezANOVA(data=alldata, dv=correct, within=c(imageType,viewingTime), wid=subject)
print(m1)

# ---- RT (correct trials only) ----
correctOnly <- subset(alldata, correct==1)
m2 <- ezANOVA(data=correctOnly, dv=RT, within=c(imageType,viewingTime), wid=subject)
print(m2)

# ---- cell means for each subject ----
accMeans <- aggregate(correct ~ subject + imageType + viewingTime, data=alldata, FUN=mean)
print(accMeans)
rtMeans <- aggregate(RT ~ subject + imageType + viewingTime, data=correctOnly, FUN=mean)
print(rtMeans)

# ---- bar graph of accuracy (same as Goldstone's script) ----
png("accuracy_graph.png", 700, 450)
print(ggplot(alldata,aes(x=imageType,y=correct,fill=viewingTime))+stat_summary(fun.data=mean_se,geom="bar",position=position_dodge(width=0.9))+stat_summary(fun.data=mean_cl_normal,geom="errorbar",position=position_dodge(0.9))+xlab("Stimulus Type")+ylab("% Correct"))
dev.off()

# ---- bar graph of RT ----
png("rt_graph.png", 700, 450)
print(ggplot(correctOnly,aes(x=imageType,y=RT,fill=viewingTime))+stat_summary(fun.data=mean_se,geom="bar",position=position_dodge(width=0.9))+stat_summary(fun.data=mean_cl_normal,geom="errorbar",position=position_dodge(0.9))+xlab("Stimulus Type")+ylab("RT (ms)"))
dev.off()
