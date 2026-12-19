package com.relieflink.dto;

public class ActionDecisionDto {
    private Long needId;
    private String remarks;
    private String reason;
    private String status;
    private String returnLocation;

    public Long getNeedId() { return needId; }
    public void setNeedId(Long needId) { this.needId = needId; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getReturnLocation() { return returnLocation; }
    public void setReturnLocation(String returnLocation) { this.returnLocation = returnLocation; }
}
